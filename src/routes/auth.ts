import express, { Request, Response } from "express";
import { User } from "../models/index.js";
import { generateToken } from "../middleware/auth.js";
import { asyncHandler } from "../middleware/errorHandler.js";

const router = express.Router();

/**
 * @route   POST /api/auth/register
 * @desc    사용자 회원가입
 * @access  Public
 */
router.post(
  "/register",
  asyncHandler(async (req, res) => {
    const { authProvider, providerId, email, nickname, address } = req.body;

    // 필수 필드 확인
    if (!authProvider || !providerId || !nickname || !address) {
      return res.status(400).json({
        success: false,
        message: "필수 정보를 모두 입력해주세요.",
      });
    }

    // 이미 존재하는 사용자 확인
    const existingUser = await User.findOne({ authProvider, providerId });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "이미 가입된 사용자입니다.",
      });
    }

    // 사용자 생성
    const user = await User.create({
      authProvider,
      providerId,
      email,
      nickname,
      address,
    });

    // 토큰 생성
    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      message: "회원가입이 완료되었습니다.",
      data: {
        token,
        user: {
          id: user._id,
          nickname: user.nickname,
          email: user.email,
          authProvider: user.authProvider,
        },
      },
    });
  })
);

/**
 * @route   POST /api/auth/login
 * @desc    사용자 로그인
 * @access  Public
 */
router.post(
  "/login",
  asyncHandler(async (req, res) => {
    const { authProvider, providerId } = req.body;

    if (!authProvider || !providerId) {
      return res.status(400).json({
        success: false,
        message: "로그인 정보를 입력해주세요.",
      });
    }

    // 사용자 확인
    const user = await User.findOne({ authProvider, providerId });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "가입되지 않은 사용자입니다.",
      });
    }

    if (user.status !== "active") {
      return res.status(403).json({
        success: false,
        message: "비활성화된 계정입니다.",
      });
    }

    // 토큰 생성
    const token = generateToken(user._id);

    res.json({
      success: true,
      message: "로그인 성공",
      data: {
        token,
        user: {
          id: user._id,
          nickname: user.nickname,
          email: user.email,
          authProvider: user.authProvider,
          isAddressVerified: user.isAddressVerified,
        },
      },
    });
  })
);

export default router;
