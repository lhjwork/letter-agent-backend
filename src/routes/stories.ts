import express, { Request, Response } from "express";
import { Story } from "../models/index.js";
import { authenticate } from "../middleware/auth.js";
import { asyncHandler, AppError } from "../middleware/errorHandler.js";
import { validateStoryCreation, validateObjectId, validatePagination } from "../middleware/validator.js";

const router = express.Router();

/**
 * @route   POST /api/stories
 * @desc    사연 작성
 * @access  Private
 */
router.post(
  "/",
  authenticate,
  validateStoryCreation,
  asyncHandler(async (req, res) => {
    const { title, content, emotionTags, visibility } = req.body;

    const story = await Story.create({
      userId: req.user._id,
      title,
      content,
      emotionTags,
      visibility: visibility || "public",
    });

    res.status(201).json({
      success: true,
      message: "사연이 등록되었습니다. 검수 후 게시됩니다.",
      data: story,
    });
  })
);

/**
 * @route   GET /api/stories
 * @desc    사연 목록 조회 (승인된 공개 사연)
 * @access  Public
 */
router.get(
  "/",
  validatePagination,
  asyncHandler(async (req, res) => {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const skip = (page - 1) * limit;

    const { emotionTags } = req.query;

    // 필터 구성
    const filter: any = {
      status: "approved",
      visibility: "public",
    };

    if (emotionTags && typeof emotionTags === "string") {
      filter.emotionTags = { $in: emotionTags.split(",") };
    }

    const [stories, total] = await Promise.all([Story.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).populate("userId", "nickname").lean(), Story.countDocuments(filter)]);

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
 * @route   GET /api/stories/my
 * @desc    내 사연 목록 조회
 * @access  Private
 */
router.get(
  "/my",
  authenticate,
  validatePagination,
  asyncHandler(async (req, res) => {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const skip = (page - 1) * limit;

    const [stories, total] = await Promise.all([Story.find({ userId: req.user._id }).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(), Story.countDocuments({ userId: req.user._id })]);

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
 * @route   GET /api/stories/:id
 * @desc    사연 상세 조회
 * @access  Public
 */
router.get(
  "/:id",
  validateObjectId("id"),
  asyncHandler(async (req, res) => {
    const story = await Story.findById(req.params.id).populate("userId", "nickname");

    if (!story) {
      throw new AppError("사연을 찾을 수 없습니다.", 404);
    }

    // 비공개 사연은 본인만 조회 가능
    if (story.visibility === "private") {
      if (!req.user || story.userId._id.toString() !== req.user._id.toString()) {
        throw new AppError("접근 권한이 없습니다.", 403);
      }
    }

    res.json({
      success: true,
      data: story,
    });
  })
);

/**
 * @route   PUT /api/stories/:id
 * @desc    사연 수정
 * @access  Private
 */
router.put(
  "/:id",
  authenticate,
  validateObjectId("id"),
  validateStoryCreation,
  asyncHandler(async (req, res) => {
    const story = await Story.findById(req.params.id);

    if (!story) {
      throw new AppError("사연을 찾을 수 없습니다.", 404);
    }

    // 본인 확인
    if (story.userId.toString() !== req.user._id.toString()) {
      throw new AppError("수정 권한이 없습니다.", 403);
    }

    // 승인된 사연은 수정 불가
    if (story.status === "approved") {
      throw new AppError("이미 승인된 사연은 수정할 수 없습니다.", 400);
    }

    const { title, content, emotionTags, visibility } = req.body;

    story.title = title || story.title;
    story.content = content;
    story.emotionTags = emotionTags || story.emotionTags;
    story.visibility = visibility || story.visibility;
    story.status = "pending"; // 재검수 필요

    await story.save();

    res.json({
      success: true,
      message: "사연이 수정되었습니다.",
      data: story,
    });
  })
);

/**
 * @route   DELETE /api/stories/:id
 * @desc    사연 삭제
 * @access  Private
 */
router.delete(
  "/:id",
  authenticate,
  validateObjectId("id"),
  asyncHandler(async (req, res) => {
    const story = await Story.findById(req.params.id);

    if (!story) {
      throw new AppError("사연을 찾을 수 없습니다.", 404);
    }

    // 본인 확인
    if (story.userId.toString() !== req.user._id.toString()) {
      throw new AppError("삭제 권한이 없습니다.", 403);
    }

    await story.deleteOne();

    res.json({
      success: true,
      message: "사연이 삭제되었습니다.",
    });
  })
);

export default router;
