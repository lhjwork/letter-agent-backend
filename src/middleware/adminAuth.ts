import jwt from "jsonwebtoken";
import { Response, NextFunction } from "express";
import { Admin } from "../models/index.js";
import config from "../config/index.js";
import { AdminRequest, JWTPayload } from "../types/index.js";
import { Types } from "mongoose";

// 관리자 JWT 토큰 생성
export const generateAdminToken = (adminId: Types.ObjectId | string): string => {
  return jwt.sign({ id: adminId, type: "admin" }, config.jwtSecret as jwt.Secret, { expiresIn: "7d" });
};

// 관리자 인증 미들웨어
export const authenticateAdmin = async (req: AdminRequest, res: Response, next: NextFunction): Promise<void | Response> => {
  try {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "관리자 인증이 필요합니다.",
      });
    }

    const decoded = jwt.verify(token, config.jwtSecret) as JWTPayload;

    if (decoded.type !== "admin") {
      return res.status(403).json({
        success: false,
        message: "관리자 권한이 필요합니다.",
      });
    }

    const admin = await Admin.findById(decoded.id).select("+password");

    if (!admin) {
      return res.status(401).json({
        success: false,
        message: "관리자를 찾을 수 없습니다.",
      });
    }

    if (admin.status !== "active") {
      return res.status(403).json({
        success: false,
        message: "비활성화된 관리자 계정입니다.",
      });
    }

    req.admin = admin;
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

// 특정 권한 확인 미들웨어
export const requirePermission = (permission: keyof import("../types/models.js").IPermissions) => {
  return (req: AdminRequest, res: Response, next: NextFunction): Response | void => {
    if (!req.admin) {
      return res.status(401).json({
        success: false,
        message: "관리자 인증이 필요합니다.",
      });
    }

    if (!req.admin.permissions[permission]) {
      return res.status(403).json({
        success: false,
        message: "해당 작업을 수행할 권한이 없습니다.",
      });
    }

    next();
  };
};

// 특정 역할 확인 미들웨어
export const requireRole = (...roles: Array<"super" | "writer" | "moderator">) => {
  return (req: AdminRequest, res: Response, next: NextFunction): Response | void => {
    if (!req.admin) {
      return res.status(401).json({
        success: false,
        message: "관리자 인증이 필요합니다.",
      });
    }

    if (!roles.includes(req.admin.role)) {
      return res.status(403).json({
        success: false,
        message: "해당 작업을 수행할 권한이 없습니다.",
      });
    }

    next();
  };
};
