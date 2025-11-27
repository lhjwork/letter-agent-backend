import mongoose, { Schema } from "mongoose";
import { IModerationLog } from "../types/models.js";

const moderationLogSchema = new Schema<IModerationLog>(
  {
    targetType: {
      type: String,
      enum: ["story", "onlineLetter"],
      required: true,
      index: true,
    },
    targetId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      index: true,
    },
    adminId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin",
      required: true,
      index: true,
    },
    action: {
      type: String,
      enum: ["approved", "rejected", "flagged"],
      required: true,
      index: true,
    },
    reason: {
      type: String,
      default: null,
      trim: true,
      maxlength: 1000,
    },
  },
  {
    timestamps: true,
  }
);

// 복합 인덱스: 특정 대상의 검수 이력 조회
moderationLogSchema.index({ targetType: 1, targetId: 1, createdAt: -1 });

// 복합 인덱스: 관리자별 검수 이력 조회
moderationLogSchema.index({ adminId: 1, action: 1, createdAt: -1 });

const ModerationLog = mongoose.model<IModerationLog>("ModerationLog", moderationLogSchema);

export default ModerationLog;
