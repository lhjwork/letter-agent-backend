import express, { Request, Response } from "express";
import bcrypt from "bcryptjs";
import { Admin, Story, OfflineLetter, ModerationLog, Notification, User } from "../models/index.js";
import { authenticateAdmin, generateAdminToken, requirePermission } from "../middleware/adminAuth.js";
import { asyncHandler, AppError } from "../middleware/errorHandler.js";
import { validateStoryStatusUpdate, validateDeliveryStatusUpdate, validateObjectId, validatePagination } from "../middleware/validator.js";

const router = express.Router();

/**
 * @route   POST /api/admin/auth/login
 * @desc    관리자 로그인
 * @access  Public
 */
router.post(
  "/auth/login",
  asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
      throw new AppError("이메일과 비밀번호를 입력해주세요.", 400);
    }

    const admin = await Admin.findOne({ email }).select("+password");

    if (!admin) {
      throw new AppError("이메일 또는 비밀번호가 올바르지 않습니다.", 401);
    }

    const isPasswordMatch = await bcrypt.compare(password, admin.password);

    if (!isPasswordMatch) {
      throw new AppError("이메일 또는 비밀번호가 올바르지 않습니다.", 401);
    }

    if (admin.status !== "active") {
      throw new AppError("비활성화된 관리자 계정입니다.", 403);
    }

    const token = generateAdminToken(admin._id);

    res.json({
      success: true,
      message: "로그인 성공",
      data: {
        token,
        admin: {
          id: admin._id,
          name: admin.name,
          email: admin.email,
          role: admin.role,
          permissions: admin.permissions,
        },
      },
    });
  })
);

/**
 * @route   GET /api/admin/stories/pending
 * @desc    검수 대기 중인 사연 목록
 * @access  Private (Admin - canReviewStories)
 */
router.get(
  "/stories/pending",
  authenticateAdmin,
  requirePermission("canReviewStories"),
  validatePagination,
  asyncHandler(async (req, res) => {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const skip = (page - 1) * limit;

    const [stories, total] = await Promise.all([
      Story.find({ status: "pending" }).sort({ createdAt: -1 }).skip(skip).limit(limit).populate("userId", "nickname email authProvider").lean(),
      Story.countDocuments({ status: "pending" }),
    ]);

    res.json({
      success: true,
      data: {
        stories,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit),
        },
      },
    });
  })
);

/**
 * @route   PUT /api/admin/stories/:id/review
 * @desc    사연 검수 (승인/거부)
 * @access  Private (Admin - canReviewStories)
 */
router.put(
  "/stories/:id/review",
  authenticateAdmin,
  requirePermission("canReviewStories"),
  validateObjectId("id"),
  validateStoryStatusUpdate,
  asyncHandler(async (req, res) => {
    const { status, reason } = req.body;

    const story = await Story.findById(req.params.id);

    if (!story) {
      throw new AppError("사연을 찾을 수 없습니다.", 404);
    }

    story.status = status;
    await story.save();

    // 검수 로그 기록
    await ModerationLog.create({
      targetType: "story",
      targetId: story._id,
      adminId: req.admin._id,
      action: status,
      reason,
    });

    // 사용자에게 알림
    await Notification.create({
      userId: story.userId,
      type: status === "approved" ? "story_approved" : "story_rejected",
      message: status === "approved" ? "사연이 승인되었습니다." : "사연이 게시 기준에 맞지 않아 승인되지 않았습니다.",
      relatedId: story._id,
    });

    res.json({
      success: true,
      message: `사연이 ${status === "approved" ? "승인" : "거부"}되었습니다.`,
      data: story,
    });
  })
);

/**
 * @route   POST /api/admin/letters/offline
 * @desc    오프라인 편지 생성 (관리자 → 사용자)
 * @access  Private (Admin - canWriteLetters)
 */
router.post(
  "/letters/offline",
  authenticateAdmin,
  requirePermission("canWriteLetters"),
  asyncHandler(async (req, res) => {
    const { sourceId, toUserId, contentSummary, type } = req.body;

    if (!sourceId || !toUserId || !type) {
      throw new AppError("필수 정보를 입력해주세요.", 400);
    }

    // 사용자 확인
    const user = await User.findById(toUserId);
    if (!user) {
      throw new AppError("사용자를 찾을 수 없습니다.", 404);
    }

    // 주소 확인
    if (!user.address || !user.address.zipcode || !user.address.address1) {
      throw new AppError("사용자의 주소 정보가 없습니다.", 400);
    }

    const offlineLetter = await OfflineLetter.create({
      type,
      sourceId,
      toUserId,
      handwrittenBy: req.admin._id,
      contentSummary,
      delivery: {
        status: "pending",
      },
    });

    res.status(201).json({
      success: true,
      message: "오프라인 편지가 생성되었습니다.",
      data: offlineLetter,
    });
  })
);

/**
 * @route   GET /api/admin/letters/offline/pending
 * @desc    발송 대기 중인 오프라인 편지 목록
 * @access  Private (Admin - canWriteLetters)
 */
router.get(
  "/letters/offline/pending",
  authenticateAdmin,
  requirePermission("canWriteLetters"),
  validatePagination,
  asyncHandler(async (req, res) => {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const skip = (page - 1) * limit;

    const [letters, total] = await Promise.all([
      OfflineLetter.find({ "delivery.status": "pending" }).sort({ createdAt: -1 }).skip(skip).limit(limit).populate("toUserId", "nickname address").populate("handwrittenBy", "name").lean(),
      OfflineLetter.countDocuments({ "delivery.status": "pending" }),
    ]);

    res.json({
      success: true,
      data: {
        letters,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit),
        },
      },
    });
  })
);

/**
 * @route   PUT /api/admin/letters/offline/:id/delivery
 * @desc    오프라인 편지 배송 상태 업데이트
 * @access  Private (Admin - canWriteLetters)
 */
router.put(
  "/letters/offline/:id/delivery",
  authenticateAdmin,
  requirePermission("canWriteLetters"),
  validateObjectId("id"),
  validateDeliveryStatusUpdate,
  asyncHandler(async (req, res) => {
    const { status } = req.body;

    const letter = await OfflineLetter.findById(req.params.id);

    if (!letter) {
      throw new AppError("편지를 찾을 수 없습니다.", 404);
    }

    letter.delivery.status = status;
    await letter.save();

    // 배송 완료 시 알림 및 주소 검증 업데이트
    if (status === "delivered") {
      await Notification.create({
        userId: letter.toUserId,
        type: "letter_delivered",
        message: "편지가 도착했습니다.",
        relatedId: letter._id,
      });

      // 주소 검증 상태 업데이트
      await User.findByIdAndUpdate(letter.toUserId, {
        isAddressVerified: true,
      });
    }

    // 배송 실패 시 알림 및 주소 검증 리셋
    if (status === "failed") {
      await User.findByIdAndUpdate(letter.toUserId, {
        isAddressVerified: false,
      });
    }

    res.json({
      success: true,
      message: "배송 상태가 업데이트되었습니다.",
      data: letter,
    });
  })
);

/**
 * @route   GET /api/admin/dashboard/stats
 * @desc    대시보드 통계
 * @access  Private (Admin)
 */
router.get(
  "/dashboard/stats",
  authenticateAdmin,
  asyncHandler(async (req, res) => {
    const [pendingStories, approvedStories, totalUsers, pendingLetters, sentLetters, deliveredLetters] = await Promise.all([
      Story.countDocuments({ status: "pending" }),
      Story.countDocuments({ status: "approved" }),
      User.countDocuments({ status: "active" }),
      OfflineLetter.countDocuments({ "delivery.status": "pending" }),
      OfflineLetter.countDocuments({ "delivery.status": "sent" }),
      OfflineLetter.countDocuments({ "delivery.status": "delivered" }),
    ]);

    res.json({
      success: true,
      data: {
        stories: {
          pending: pendingStories,
          approved: approvedStories,
        },
        users: {
          total: totalUsers,
        },
        letters: {
          pending: pendingLetters,
          sent: sentLetters,
          delivered: deliveredLetters,
        },
      },
    });
  })
);

export default router;
