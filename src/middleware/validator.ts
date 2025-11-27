import { body, param, query, validationResult } from "express-validator";
import { Request, Response, NextFunction } from "express";

// 유효성 검사 결과 확인 미들웨어
export const validate = (req: Request, res: Response, next: NextFunction): void | Response => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: "입력 데이터가 올바르지 않습니다.",
      errors: errors.array(),
    });
  }
  next();
};

// 사연 작성 검증
export const validateStoryCreation = [
  body("content").trim().notEmpty().withMessage("사연 내용은 필수입니다.").isLength({ min: 10, max: 5000 }).withMessage("사연은 10자 이상 5000자 이하로 작성해주세요."),
  body("title").optional().trim().isLength({ max: 200 }).withMessage("제목은 200자 이하로 작성해주세요."),
  body("emotionTags").optional().isArray().withMessage("감정 태그는 배열 형식이어야 합니다."),
  body("visibility").optional().isIn(["public", "private"]).withMessage("공개 설정이 올바르지 않습니다."),
  validate,
];

// 온라인 편지 작성 검증
export const validateOnlineLetterCreation = [
  body("toStoryId").notEmpty().withMessage("사연 ID는 필수입니다.").isMongoId().withMessage("올바른 사연 ID가 아닙니다."),
  body("content").trim().notEmpty().withMessage("편지 내용은 필수입니다.").isLength({ min: 10, max: 3000 }).withMessage("편지는 10자 이상 3000자 이하로 작성해주세요."),
  validate,
];

// 주소 업데이트 검증
export const validateAddressUpdate = [
  body("address.zipcode").notEmpty().withMessage("우편번호는 필수입니다.").trim().isLength({ min: 5, max: 10 }).withMessage("올바른 우편번호를 입력해주세요."),
  body("address.address1").notEmpty().withMessage("주소는 필수입니다.").trim().isLength({ min: 5, max: 200 }).withMessage("올바른 주소를 입력해주세요."),
  body("address.address2").optional().trim().isLength({ max: 200 }).withMessage("상세 주소는 200자 이하로 입력해주세요."),
  validate,
];

// ObjectId 검증
export const validateObjectId = (paramName: string) => [param(paramName).isMongoId().withMessage("올바른 ID 형식이 아닙니다."), validate];

// 페이지네이션 검증
export const validatePagination = [
  query("page").optional().isInt({ min: 1 }).withMessage("페이지는 1 이상의 숫자여야 합니다."),
  query("limit").optional().isInt({ min: 1, max: 100 }).withMessage("limit은 1~100 사이의 숫자여야 합니다."),
  validate,
];

// 사연 상태 업데이트 검증 (관리자)
export const validateStoryStatusUpdate = [
  body("status").notEmpty().withMessage("상태는 필수입니다.").isIn(["approved", "rejected"]).withMessage("올바른 상태가 아닙니다."),
  body("reason").optional().trim().isLength({ max: 1000 }).withMessage("사유는 1000자 이하로 입력해주세요."),
  validate,
];

// 오프라인 편지 배송 상태 업데이트 검증 (관리자)
export const validateDeliveryStatusUpdate = [
  body("status").notEmpty().withMessage("배송 상태는 필수입니다.").isIn(["pending", "sent", "delivered", "failed"]).withMessage("올바른 배송 상태가 아닙니다."),
  validate,
];
