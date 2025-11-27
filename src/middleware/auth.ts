import jwt from "jsonwebtoken";
import { Response, NextFunction } from "express";
import { User } from "../models/index.js";
import config from "../config/index.js";
import { AuthRequest, JWTPayload } from "../types/index.js";
import { Types } from "mongoose";

// JWT 토큰 생성
export const generateToken = (userId: Types.ObjectId | string): string => {
  return jwt.sign({ id: userId }, config.jwtSecret as jwt.Secret, {
    expiresIn: "7d",
  });
};

// JWT 토큰 검증 미들웨어
export const authenticate = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void | Response> => {
  try {
    let token;

    // Authorization 헤더에서 토큰 추출
    if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "인증이 필요합니다.",
      });
    }

    // 토큰 검증
    const decoded = jwt.verify(token, config.jwtSecret) as JWTPayload;

    // 사용자 조회
    const user = await User.findById(decoded.id);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "사용자를 찾을 수 없습니다.",
      });
    }

    if (user.status !== "active") {
      return res.status(403).json({
        success: false,
        message: "비활성화된 계정입니다.",
      });
    }

    req.user = user;
    next();
  } catch (error: any) {
    if (error.name === "JsonWebTokenError") {
      return res.status(401).json({
        success: false,
        message: "유효하지 않은 토큰입니다.",
      });
    }

    if (error.name === "TokenExpiredError") {
      return res.status(401).json({
        success: false,
        message: "토큰이 만료되었습니다.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "인증 처리 중 오류가 발생했습니다.",
    });
  }
};

// 선택적 인증 (로그인하지 않아도 접근 가능하지만, 로그인한 경우 user 정보 제공)
export const optionalAuthenticate = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
      return next();
    }

    const decoded = jwt.verify(token, config.jwtSecret) as JWTPayload;
    const user = await User.findById(decoded.id);

    if (user && user.status === "active") {
      req.user = user;
    }

    next();
  } catch (error) {
    // 에러가 발생해도 계속 진행
    next();
  }
};
