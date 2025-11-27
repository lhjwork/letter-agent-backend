// Express Request 확장
declare global {
  namespace Express {
    interface Request {
      user?: import("./models").IUser;
      admin?: import("./models").IAdmin;
    }
  }
}

export {};
