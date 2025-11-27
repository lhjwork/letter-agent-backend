import mongoose, { Schema } from "mongoose";
import { IUser, IAddress, IPreferences } from "../types/models.js";

const addressSchema = new Schema<IAddress>(
  {
    zipcode: {
      type: String,
      required: true,
      trim: true,
    },
    address1: {
      type: String,
      required: true,
      trim: true,
    },
    address2: {
      type: String,
      default: null,
      trim: true,
    },
  },
  { _id: false }
);

const preferencesSchema = new Schema<IPreferences>(
  {
    allowOfflineDelivery: {
      type: Boolean,
      default: true,
    },
    allowOnlineLetters: {
      type: Boolean,
      default: true,
    },
  },
  { _id: false }
);

const userSchema = new Schema<IUser>(
  {
    // 🔐 인증 (Auth.js)
    authProvider: {
      type: String,
      enum: ["kakao", "naver", "instagram", "email"],
      required: true,
    },
    providerId: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      default: null,
      trim: true,
      lowercase: true,
      sparse: true, // allows multiple null values
    },

    // 🪪 기본 정보
    nickname: {
      type: String,
      required: true,
      trim: true,
      maxlength: 50,
    },

    // 📮 배송 정보 (필수)
    address: {
      type: addressSchema,
      required: true,
    },
    isAddressVerified: {
      type: Boolean,
      default: false,
    },

    // ⚙️ 서비스 설정
    preferences: {
      type: preferencesSchema,
      default: () => ({}),
    },

    status: {
      type: String,
      enum: ["active", "inactive", "blocked"],
      default: "active",
    },
  },
  {
    timestamps: true,
  }
);

// 복합 인덱스: provider + providerId는 유니크해야 함
userSchema.index({ authProvider: 1, providerId: 1 }, { unique: true });

// 이메일 인덱스 (존재하는 경우에만 유니크)
userSchema.index({ email: 1 }, { unique: true, sparse: true });

// 주소 변경 시 검증 상태 리셋
userSchema.pre("save", function (next) {
  if (this.isModified("address") && !this.isNew) {
    this.isAddressVerified = false;
  }
  next();
});

const User = mongoose.model<IUser>("User", userSchema);

export default User;
