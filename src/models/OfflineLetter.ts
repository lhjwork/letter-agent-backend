import mongoose, { Schema } from "mongoose";
import { IOfflineLetter, IDelivery } from "../types/models.js";

const deliverySchema = new Schema<IDelivery>(
  {
    method: {
      type: String,
      enum: ["post"],
      default: "post",
    },
    status: {
      type: String,
      enum: ["pending", "sent", "delivered", "failed"],
      default: "pending",
    },
    sentAt: {
      type: Date,
      default: null,
    },
    deliveredAt: {
      type: Date,
      default: null,
    },
  },
  { _id: false }
);

const offlineLetterSchema = new Schema<IOfflineLetter>(
  {
    type: {
      type: String,
      enum: ["admin", "user"],
      required: true,
      index: true,
    },
    sourceId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      index: true,
      // Story 또는 OnlineLetter의 ObjectId
    },
    toUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    handwrittenBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin",
      default: null,
    },
    contentSummary: {
      type: String,
      default: null,
      trim: true,
      maxlength: 500,
    },
    delivery: {
      type: deliverySchema,
      default: () => ({}),
    },
    isOnlineVisible: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// 복합 인덱스: 수신자별 배송 상태 조회
offlineLetterSchema.index({ toUserId: 1, "delivery.status": 1 });

// 복합 인덱스: 타입별 배송 상태 조회 (관리자 대시보드용)
offlineLetterSchema.index({ type: 1, "delivery.status": 1 });

// 작성자별 편지 조회 (관리자 작업량 확인용)
offlineLetterSchema.index({ handwrittenBy: 1 });

// 배송 상태 변경 시 타임스탬프 자동 설정
offlineLetterSchema.pre("save", function (next) {
  if (this.isModified("delivery.status")) {
    if (this.delivery.status === "sent" && !this.delivery.sentAt) {
      this.delivery.sentAt = new Date();
    }
    if (this.delivery.status === "delivered" && !this.delivery.deliveredAt) {
      this.delivery.deliveredAt = new Date();
    }
  }
  next();
});

const OfflineLetter = mongoose.model<IOfflineLetter>("OfflineLetter", offlineLetterSchema);

export default OfflineLetter;
