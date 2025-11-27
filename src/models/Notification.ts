import mongoose, { Schema } from "mongoose";
import { INotification } from "../types/models.js";

const notificationSchema = new Schema<INotification>(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: ["letter_sent", "letter_delivered", "online_letter_received", "story_approved", "story_rejected"],
      required: true,
      index: true,
    },
    message: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500,
    },
    relatedId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null,
      // Story, OnlineLetter, OfflineLetter의 ObjectId
    },
    read: {
      type: Boolean,
      default: false,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

// 복합 인덱스: 사용자별 읽지 않은 알림 조회
notificationSchema.index({ userId: 1, read: 1, createdAt: -1 });

// 복합 인덱스: 사용자별 타입별 알림 조회
notificationSchema.index({ userId: 1, type: 1, createdAt: -1 });

const Notification = mongoose.model<INotification>("Notification", notificationSchema);

export default Notification;
