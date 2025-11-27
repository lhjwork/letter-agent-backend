import { Request } from "express";
import { IUser, IAdmin } from "./models.js";

// Request with authenticated user
export interface AuthRequest extends Request {
  user?: IUser;
}

// Request with authenticated admin
export interface AdminRequest extends Request {
  admin?: IAdmin;
}

// JWT Payload
export interface JWTPayload {
  id: string;
  type?: "admin";
}

// Config types
export interface Config {
  port: number | string;
  nodeEnv: string;
  mongodbUri: string;
  jwtSecret: string;
  jwtExpire: string;
  auth: {
    kakao: {
      clientId?: string;
      clientSecret?: string;
      callbackUrl: string;
    };
    naver: {
      clientId?: string;
      clientSecret?: string;
      callbackUrl: string;
    };
    instagram: {
      clientId?: string;
      clientSecret?: string;
      callbackUrl: string;
    };
  };
  corsOrigin: string;
  defaultPageSize: number;
  maxPageSize: number;
}

// API Response types
export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  errors?: string[];
}

export interface PaginationResponse<T> {
  success: boolean;
  data: {
    items?: T[];
    stories?: T[];
    letters?: T[];
    notifications?: T[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      pages: number;
    };
    unreadCount?: number;
  };
}
