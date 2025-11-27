import mongoose, { Schema } from "mongoose";
import { IStory } from "../types/models.js";

const storySchema = new Schema<IStory>(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    title: {
      type: String,
      default: null,
      trim: true,
      maxlength: 200,
    },
    content: {
      type: String,
      required: true,
      trim: true,
      maxlength: 5000,
    },
    emotionTags: [
      {
        type: String,
        trim: true,
        lowercase: true,
      },
    ],
    visibility: {
      type: String,
      enum: ["public", "private"],
      default: "public",
    },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

// 복합 인덱스: 사용자별 승인된 공개 사연 조회
storySchema.index({ userId: 1, status: 1, visibility: 1 });

// 감정 태그 기반 검색
storySchema.index({ emotionTags: 1, status: 1 });

const Story = mongoose.model<IStory>("Story", storySchema);

export default Story;
