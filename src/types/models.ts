import { Document, Types } from "mongoose";

// Address 인터페이스
export interface IAddress {
  zipcode: string;
  address1: string;
  address2?: string | null;
}

// Preferences 인터페이스
export interface IPreferences {
  allowOfflineDelivery: boolean;
  allowOnlineLetters: boolean;
}

// User 인터페이스
export interface IUser extends Document {
  _id: Types.ObjectId;
  authProvider: "kakao" | "naver" | "instagram" | "email";
  providerId: string;
  email?: string | null;
  nickname: string;
  address: IAddress;
  isAddressVerified: boolean;
  preferences: IPreferences;
  status: "active" | "inactive" | "blocked";
  createdAt: Date;
  updatedAt: Date;
}

// Story 인터페이스
export interface IStory extends Document {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  title?: string | null;
  content: string;
  emotionTags: string[];
  visibility: "public" | "private";
  status: "pending" | "approved" | "rejected";
  createdAt: Date;
  updatedAt: Date;
}

// OnlineLetter 인터페이스
export interface IOnlineLetter extends Document {
  _id: Types.ObjectId;
  fromUserId: Types.ObjectId;
  toStoryId: Types.ObjectId;
  toUserId: Types.ObjectId;
  content: string;
  status: "draft" | "sent" | "cancelled";
  sentAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

// Delivery 인터페이스
export interface IDelivery {
  method: "post";
  status: "pending" | "sent" | "delivered" | "failed";
  sentAt?: Date | null;
  deliveredAt?: Date | null;
}

// OfflineLetter 인터페이스
export interface IOfflineLetter extends Document {
  _id: Types.ObjectId;
  type: "admin" | "user";
  sourceId: Types.ObjectId;
  toUserId: Types.ObjectId;
  handwrittenBy?: Types.ObjectId | null;
  contentSummary?: string | null;
  delivery: IDelivery;
  isOnlineVisible: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// Permissions 인터페이스
export interface IPermissions {
  canReviewStories: boolean;
  canWriteLetters: boolean;
  canAccessAddress: boolean;
}

// Admin 인터페이스
export interface IAdmin extends Document {
  _id: Types.ObjectId;
  name: string;
  email: string;
  password: string;
  role: "super" | "writer" | "moderator";
  permissions: IPermissions;
  status: "active" | "inactive";
  createdAt: Date;
  updatedAt: Date;
}

// ModerationLog 인터페이스
export interface IModerationLog extends Document {
  _id: Types.ObjectId;
  targetType: "story" | "onlineLetter";
  targetId: Types.ObjectId;
  adminId: Types.ObjectId;
  action: "approved" | "rejected" | "flagged";
  reason?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

// Notification 인터페이스
export interface INotification extends Document {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  type: "letter_sent" | "letter_delivered" | "online_letter_received" | "story_approved" | "story_rejected";
  message: string;
  relatedId?: Types.ObjectId | null;
  read: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// ActivePeriod 인터페이스
export interface IActivePeriod {
  from: Date;
  to: Date;
}

// Advertisement 인터페이스
export interface IAdvertisement extends Document {
  _id: Types.ObjectId;
  sponsorName: string;
  contentType: "banner" | "native";
  imageUrl?: string;
  linkUrl?: string;
  description?: string;
  targetEmotionTags: string[];
  activePeriod: IActivePeriod;
  status: "active" | "inactive" | "expired";
  impressions: number;
  clicks: number;
  createdAt: Date;
  updatedAt: Date;
}
