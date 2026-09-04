import { Schema, model, models } from "mongoose";
const UserSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      index: true,
      lowercase: true,
    },
    phone: String,
    passwordHash: { type: String, required: true, select: false },
    role: {
      type: String,
      enum: ["SUPER_ADMIN", "ADMIN", "CONTRIBUTOR", "FAN"],
      default: "FAN",
      index: true,
    },
    status: { type: String, enum: ["ACTIVE", "SUSPENDED"], default: "ACTIVE" },
    mustChangePassword: { type: Boolean, default: false },
    avatar: { url: String, publicId: String },
    preferences: {
      teams: [String],
      sports: [String],
      noSpoilers: { type: Boolean, default: false },
    },
    lastLoginAt: Date,
  },
  { timestamps: true },
);
export const User = models.User || model("User", UserSchema);
