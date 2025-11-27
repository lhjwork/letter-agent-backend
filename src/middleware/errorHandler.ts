import { Request, Response, NextFunction } from "express";
import { Error as MongooseError } from "mongoose";

interface MongoError extends Error {
  code?: number;
  keyPattern?: Record<string, number>;
}

interface ValidationErrorItem {
  message: string;
}

// 에러 핸들링 미들웨어
export const errorHandler = (err: any, _req: Request, res: Response, _next: NextFunction) => {
  console.error("Error:", err);

  // Mongoose 중복 키 에러
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern)[0];
    return res.status(400).json({
      success: false,
      message: `이미 존재하는 ${field}입니다.`,
    });
  }

  // Mongoose 유효성 검사 에러
  if (err.name === "ValidationError") {
    const validationErr = err as MongooseError.ValidationError;
    const messages = Object.values(validationErr.errors).map((e: any) => e.message);
    return res.status(400).json({
      success: false,
      message: "입력 데이터가 올바르지 않습니다.",
      errors: messages,
    });
  }

  // Mongoose CastError (잘못된 ObjectId)
  if (err.name === "CastError") {
    return res.status(400).json({
      success: false,
      message: "잘못된 ID 형식입니다.",
    });
  }

  // 기본 에러 응답
  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    success: false,
    message: err.message || "서버 오류가 발생했습니다.",
    ...(process.env.NODE_ENV === "development" && { stack: err.stack }),
  });
};

// 404 핸들러
export const notFound = (_req: Request, res: Response, _next: NextFunction) => {
  res.status(404).json({
    success: false,
    message: "요청한 리소스를 찾을 수 없습니다.",
  });
};

// Custom Error 클래스
export class AppError extends Error {
  statusCode: number;
  isOperational: boolean;

  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

// Async 핸들러 (try-catch 자동화)
export const asyncHandler =
  (fn: (req: Request, res: Response, next: NextFunction) => Promise<any>) =>
  (req: Request, res: Response, next: NextFunction): void => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
