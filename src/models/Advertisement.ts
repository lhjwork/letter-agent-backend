import mongoose, { Schema } from "mongoose";
import { IAdvertisement, IActivePeriod } from "../types/models.js";

const activePeriodSchema = new Schema<IActivePeriod>(
  {
    from: {
      type: Date,
      required: true,
    },
    to: {
      type: Date,
      required: true,
    },
  },
  { _id: false }
);

const advertisementSchema = new Schema<IAdvertisement>(
  {
    sponsorName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    contentType: {
      type: String,
      enum: ["banner", "native"],
      required: true,
    },
    imageUrl: {
      type: String,
      trim: true,
    },
    linkUrl: {
      type: String,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 1000,
    },
    targetEmotionTags: [
      {
        type: String,
        trim: true,
        lowercase: true,
      },
    ],
    activePeriod: {
      type: activePeriodSchema,
      required: true,
    },
    status: {
      type: String,
      enum: ["active", "inactive", "expired"],
      default: "active",
      index: true,
    },
    impressions: {
      type: Number,
      default: 0,
    },
    clicks: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

// 복합 인덱스: 활성 광고 조회
advertisementSchema.index({
  status: 1,
  "activePeriod.from": 1,
  "activePeriod.to": 1,
});

// 감정 태그 기반 광고 조회
advertisementSchema.index({ targetEmotionTags: 1, status: 1 });

// 만료된 광고 자동 상태 변경
advertisementSchema.pre("save", function (next) {
  const now = new Date();
  if (this.activePeriod.to < now && this.status === "active") {
    this.status = "expired";
  }
  next();
});

const Advertisement = mongoose.model<IAdvertisement>("Advertisement", advertisementSchema);

export default Advertisement;
