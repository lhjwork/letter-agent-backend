import { Request } from "express";

// 쿼리 파라미터를 안전하게 정수로 변환
export const getPageFromQuery = (req: Request, defaultPage: number = 1): number => {
  const page = req.query.page;
  if (typeof page === "string") {
    const parsed = parseInt(page, 10);
    return isNaN(parsed) ? defaultPage : parsed;
  }
  return defaultPage;
};

export const getLimitFromQuery = (req: Request, defaultLimit: number = 20): number => {
  const limit = req.query.limit;
  if (typeof limit === "string") {
    const parsed = parseInt(limit, 10);
    return isNaN(parsed) ? defaultLimit : parsed;
  }
  return defaultLimit;
};

// emotionTags 쿼리 파싱
export const getEmotionTagsFromQuery = (req: Request): string[] | undefined => {
  const tags = req.query.emotionTags;
  if (typeof tags === "string") {
    return tags.split(",");
  }
  return undefined;
};
