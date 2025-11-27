import express from "express";
import { Notification } from "../models/index.js";
import { authenticate } from "../middleware/auth.js";
import { asyncHandler, AppError } from "../middleware/errorHandler.js";
import { validateObjectId, validatePagination } from "../middleware/validator.js";

const router = express.Router();

/**
 * @route   GET /api/notifications
 * @desc    알림 목록 조회
 * @access  Private
 */
router.get(
  "/",
  authenticate,
  validatePagination,
  asyncHandler(async (req, res) => {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const skip = (page - 1) * limit;

    const { unreadOnly } = req.query;

    const filter: any = { userId: req.user._id };
    if (unreadOnly === "true") {
      filter.read = false;
    }

    const [notifications, total, unreadCount] = await Promise.all([
      Notification.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      Notification.countDocuments(filter),
      Notification.countDocuments({ userId: req.user._id, read: false }),
    ]);

    res.json({
      success: true,
      data: {
        notifications,
        unreadCount,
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
 * @route   PUT /api/notifications/:id/read
 * @desc    알림 읽음 처리
 * @access  Private
 */
router.put(
  "/:id/read",
  authenticate,
  validateObjectId("id"),
  asyncHandler(async (req, res) => {
    const notification = await Notification.findById(req.params.id);

    if (!notification) {
      throw new AppError("알림을 찾을 수 없습니다.", 404);
    }

    // 본인 확인
    if (notification.userId.toString() !== req.user._id.toString()) {
      throw new AppError("권한이 없습니다.", 403);
    }

    notification.read = true;
    await notification.save();

    res.json({
      success: true,
      message: "알림을 읽음 처리했습니다.",
      data: notification,
    });
  })
);

/**
 * @route   PUT /api/notifications/read-all
 * @desc    모든 알림 읽음 처리
 * @access  Private
 */
router.put(
  "/read-all",
  authenticate,
  asyncHandler(async (req, res) => {
    await Notification.updateMany({ userId: req.user._id, read: false }, { read: true });

    res.json({
      success: true,
      message: "모든 알림을 읽음 처리했습니다.",
    });
  })
);

/**
 * @route   DELETE /api/notifications/:id
 * @desc    알림 삭제
 * @access  Private
 */
router.delete(
  "/:id",
  authenticate,
  validateObjectId("id"),
  asyncHandler(async (req, res) => {
    const notification = await Notification.findById(req.params.id);

    if (!notification) {
      throw new AppError("알림을 찾을 수 없습니다.", 404);
    }

    // 본인 확인
    if (notification.userId.toString() !== req.user._id.toString()) {
      throw new AppError("권한이 없습니다.", 403);
    }

    await notification.deleteOne();

    res.json({
      success: true,
      message: "알림이 삭제되었습니다.",
    });
  })
);

export default router;
