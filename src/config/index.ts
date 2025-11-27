import dotenv from "dotenv";
import { Config } from "../types/index.js";

dotenv.config();

const config: Config = {
  // Server
  port: process.env.PORT || 3000,
  nodeEnv: process.env.NODE_ENV || "development",

  // Database
  mongodbUri: process.env.MONGODB_URI || "mongodb://localhost:27017/letter",

  // JWT
  jwtSecret: process.env.JWT_SECRET || "your-secret-key-change-in-production",
  jwtExpire: process.env.JWT_EXPIRE || "7d",

  // Auth Providers
  auth: {
    kakao: {
      clientId: process.env.KAKAO_CLIENT_ID,
      clientSecret: process.env.KAKAO_CLIENT_SECRET,
      callbackUrl: process.env.KAKAO_CALLBACK_URL || "http://localhost:3000/auth/kakao/callback",
    },
    naver: {
      clientId: process.env.NAVER_CLIENT_ID,
      clientSecret: process.env.NAVER_CLIENT_SECRET,
      callbackUrl: process.env.NAVER_CALLBACK_URL || "http://localhost:3000/auth/naver/callback",
    },
    instagram: {
      clientId: process.env.INSTAGRAM_CLIENT_ID,
      clientSecret: process.env.INSTAGRAM_CLIENT_SECRET,
      callbackUrl: process.env.INSTAGRAM_CALLBACK_URL || "http://localhost:3000/auth/instagram/callback",
    },
  },

  // CORS
  corsOrigin: process.env.CORS_ORIGIN || "http://localhost:3000",

  // Pagination
  defaultPageSize: 20,
  maxPageSize: 100,
};

export default config;
