import express, { Request, Response } from "express";
import { User } from "../models/index.js";
import { authenticate } from "../middleware/auth.js";
import { asyncHandler } from "../middleware/errorHandler.js";
import { validateAddressUpdate } from "../middleware/validator.js";

const router = express.Router();

/**
 * @route   GET /api/users/me
 * @desc    내 정보 조회
 * @access  Private
 */
router.get(
  "/me",
  authenticate,
  asyncHandler(async (req, res) => {
    const user = await User.findById(req.user._id).select("-__v");

    res.json({
      success: true,
      data: user,
    });
  })
);

/**
 * @route   PUT /api/users/me
 * @desc    내 정보 수정
 * @access  Private
 */
router.put(
  "/me",
  authenticate,
  asyncHandler(async (req, res) => {
    const { nickname, preferences } = req.body;

    const user = await User.findById(req.user._id);

    if (nickname) {
      user.nickname = nickname;
    }

    if (preferences) {
      user.preferences = {
        ...user.preferences,
        ...preferences,
      };
    }

    await user.save();

    res.json({
      success: true,
      message: "정보가 수정되었습니다.",
      data: user,
    });
  })
);

/**
 * @route   PUT /api/users/me/address
 * @desc    주소 수정
 * @access  Private
 */
router.put(
  "/me/address",
  authenticate,
  validateAddressUpdate,
  asyncHandler(async (req, res) => {
    const { address } = req.body;

    const user = await User.findById(req.user._id);
    user.address = address;
    // isAddressVerified는 pre save hook에서 자동으로 false로 변경됨

    await user.save();

    res.json({
      success: true,
      message: "주소가 수정되었습니다. 편지가 정확히 도착할 수 있도록 주소를 다시 한 번 확인해주세요.",
      data: {
        address: user.address,
        isAddressVerified: user.isAddressVerified,
      },
    });
  })
);

/**
 * @route   PUT /api/users/me/preferences
 * @desc    서비스 설정 변경
 * @access  Private
 */
router.put(
  "/me/preferences",
  authenticate,
  asyncHandler(async (req, res) => {
    const { allowOfflineDelivery, allowOnlineLetters } = req.body;

    const user = await User.findById(req.user._id);

    if (typeof allowOfflineDelivery === "boolean") {
      user.preferences.allowOfflineDelivery = allowOfflineDelivery;
    }

    if (typeof allowOnlineLetters === "boolean") {
      user.preferences.allowOnlineLetters = allowOnlineLetters;
    }

    await user.save();

    res.json({
      success: true,
      message: "설정이 변경되었습니다.",
      data: user.preferences,
    });
  })
);

/**
 * @route   DELETE /api/users/me
 * @desc    회원 탈퇴
 * @access  Private
 */
router.delete(
  "/me",
  authenticate,
  asyncHandler(async (req, res) => {
    const user = await User.findById(req.user._id);

    // 실제로 삭제하지 않고 비활성화
    user.status = "inactive";
    await user.save();

    res.json({
      success: true,
      message: "회원 탈퇴가 완료되었습니다.",
    });
  })
);

export default router;
