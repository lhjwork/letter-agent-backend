import mongoose, { Schema } from "mongoose";
import { IOnlineLetter } from "../types/models.js";

const onlineLetterSchema = new Schema<IOnlineLetter>(
  {
    fromUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    toStoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Story",
      required: true,
      index: true,
    },
    toUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    content: {
      type: String,
      required: true,
      trim: true,
      maxlength: 3000,
    },
    status: {
      type: String,
      enum: ["draft", "sent", "cancelled"],
      default: "draft",
      index: true,
    },
    sentAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// 복합 인덱스: 사용자별 전송된 편지 조회
onlineLetterSchema.index({ fromUserId: 1, status: 1 });

// 복합 인덱스: 사연별 받은 편지 조회
onlineLetterSchema.index({ toStoryId: 1, status: 1 });

// 복합 인덱스: 수신자별 편지 조회
onlineLetterSchema.index({ toUserId: 1, status: 1 });

// 전송 시 sentAt 자동 설정
onlineLetterSchema.pre("save", function (next) {
  if (this.isModified("status") && this.status === "sent" && !this.sentAt) {
    this.sentAt = new Date();
  }
  next();
});

const OnlineLetter = mongoose.model<IOnlineLetter>("OnlineLetter", onlineLetterSchema);

export default OnlineLetter;
