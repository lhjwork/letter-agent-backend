import mongoose, { Schema } from "mongoose";
import { IAdmin, IPermissions } from "../types/models.js";

const permissionsSchema = new Schema<IPermissions>(
  {
    canReviewStories: {
      type: Boolean,
      default: false,
    },
    canWriteLetters: {
      type: Boolean,
      default: false,
    },
    canAccessAddress: {
      type: Boolean,
      default: false,
    },
  },
  { _id: false }
);

const adminSchema = new Schema<IAdmin>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    password: {
      type: String,
      required: true,
    },
    role: {
      type: String,
      enum: ["super", "writer", "moderator"],
      default: "writer",
    },
    permissions: {
      type: permissionsSchema,
      default: () => ({}),
    },
    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
    },
  },
  {
    timestamps: true,
  }
);

// 이메일 인덱스
adminSchema.index({ email: 1 });

// role별 권한 자동 설정
adminSchema.pre("save", function (next) {
  if (this.isModified("role")) {
    switch (this.role) {
      case "super":
        this.permissions = {
          canReviewStories: true,
          canWriteLetters: true,
          canAccessAddress: true,
        };
        break;
      case "writer":
        this.permissions = {
          canReviewStories: false,
          canWriteLetters: true,
          canAccessAddress: true,
        };
        break;
      case "moderator":
        this.permissions = {
          canReviewStories: true,
          canWriteLetters: false,
          canAccessAddress: false,
        };
        break;
    }
  }
  next();
});

// 비밀번호는 select: false로 기본적으로 조회되지 않도록 설정
adminSchema.path("password").select(false);

const Admin = mongoose.model<IAdmin>("Admin", adminSchema);

export default Admin;
