import express from "express";
import { OnlineLetter, Story, OfflineLetter, Notification } from "../models/index.js";
import { authenticate } from "../middleware/auth.js";
import { asyncHandler, AppError } from "../middleware/errorHandler.js";
import { validateOnlineLetterCreation, validateObjectId, validatePagination } from "../middleware/validator.js";

const router = express.Router();

/**
 * @route   POST /api/letters/online
 * @desc    온라인 편지 작성
 * @access  Private
 */
router.post(
  "/online",
  authenticate,
  validateOnlineLetterCreation,
  asyncHandler(async (req, res) => {
    const { toStoryId, content } = req.body;

    // 사연 존재 및 상태 확인
    const story = await Story.findById(toStoryId);
    if (!story) {
      throw new AppError("사연을 찾을 수 없습니다.", 404);
    }

    if (story.status !== "approved") {
      throw new AppError("승인된 사연에만 편지를 보낼 수 있습니다.", 400);
    }

    // 본인 사연에는 편지 작성 불가
    if (story.userId.toString() === req.user._id.toString()) {
      throw new AppError("본인의 사연에는 편지를 보낼 수 없습니다.", 400);
    }

    const letter = await OnlineLetter.create({
      fromUserId: req.user._id,
      toStoryId,
      toUserId: story.userId,
      content,
      status: "draft",
    });

    res.status(201).json({
      success: true,
      message: "편지가 임시 저장되었습니다.",
      data: letter,
    });
  })
);

/**
 * @route   PUT /api/letters/online/:id/send
 * @desc    온라인 편지 전송
 * @access  Private
 */
router.put(
  "/online/:id/send",
  authenticate,
  validateObjectId("id"),
  asyncHandler(async (req, res) => {
    const letter = await OnlineLetter.findById(req.params.id);

    if (!letter) {
      throw new AppError("편지를 찾을 수 없습니다.", 404);
    }

    // 본인 확인
    if (letter.fromUserId.toString() !== req.user._id.toString()) {
      throw new AppError("권한이 없습니다.", 403);
    }

    // 상태 확인
    if (letter.status !== "draft") {
      throw new AppError("임시 저장된 편지만 전송할 수 있습니다.", 400);
    }

    letter.status = "sent";
    letter.sentAt = new Date();
    await letter.save();

    // 알림 생성
    await Notification.create({
      userId: letter.toUserId,
      type: "online_letter_received",
      message: "새로운 편지가 도착했습니다.",
      relatedId: letter._id,
    });

    res.json({
      success: true,
      message: "편지가 전송되었습니다.",
      data: letter,
    });
  })
);

/**
 * @route   PUT /api/letters/online/:id/cancel
 * @desc    온라인 편지 취소
 * @access  Private
 */
router.put(
  "/online/:id/cancel",
  authenticate,
  validateObjectId("id"),
  asyncHandler(async (req, res) => {
    const letter = await OnlineLetter.findById(req.params.id);

    if (!letter) {
      throw new AppError("편지를 찾을 수 없습니다.", 404);
    }

    // 본인 확인
    if (letter.fromUserId.toString() !== req.user._id.toString()) {
      throw new AppError("권한이 없습니다.", 403);
    }

    // 오프라인 편지 작성이 시작된 경우 취소 불가
    const offlineLetter = await OfflineLetter.findOne({ sourceId: letter._id });
    if (offlineLetter && offlineLetter.handwrittenBy) {
      throw new AppError("이미 수기 편지 작성이 시작되어 취소할 수 없습니다.", 400);
    }

    letter.status = "cancelled";
    await letter.save();

    res.json({
      success: true,
      message: "편지가 취소되었습니다.",
    });
  })
);

/**
 * @route   GET /api/letters/online/sent
 * @desc    보낸 온라인 편지 목록
 * @access  Private
 */
router.get(
  "/online/sent",
  authenticate,
  validatePagination,
  asyncHandler(async (req, res) => {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const skip = (page - 1) * limit;

    const [letters, total] = await Promise.all([
      OnlineLetter.find({ fromUserId: req.user._id }).sort({ createdAt: -1 }).skip(skip).limit(limit).populate("toStoryId", "title content").populate("toUserId", "nickname").lean(),
      OnlineLetter.countDocuments({ fromUserId: req.user._id }),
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
 * @route   GET /api/letters/online/received
 * @desc    받은 온라인 편지 목록
 * @access  Private
 */
router.get(
  "/online/received",
  authenticate,
  validatePagination,
  asyncHandler(async (req, res) => {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const skip = (page - 1) * limit;

    const [letters, total] = await Promise.all([
      OnlineLetter.find({ toUserId: req.user._id, status: "sent" }).sort({ sentAt: -1 }).skip(skip).limit(limit).populate("fromUserId", "nickname").populate("toStoryId", "title content").lean(),
      OnlineLetter.countDocuments({ toUserId: req.user._id, status: "sent" }),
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
 * @route   GET /api/letters/offline/my
 * @desc    내 오프라인 편지 목록 (받은 편지)
 * @access  Private
 */
router.get(
  "/offline/my",
  authenticate,
  validatePagination,
  asyncHandler(async (req, res) => {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const skip = (page - 1) * limit;

    const [letters, total] = await Promise.all([
      OfflineLetter.find({ toUserId: req.user._id }).sort({ createdAt: -1 }).skip(skip).limit(limit).populate("handwrittenBy", "name").lean(),
      OfflineLetter.countDocuments({ toUserId: req.user._id }),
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

export default router;
