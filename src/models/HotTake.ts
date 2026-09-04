import { Schema, model, models } from "mongoose";
const HotTakeSchema = new Schema(
  {
    match: {
      type: Schema.Types.ObjectId,
      ref: "Match",
      required: true,
      index: true,
    },
    author: { type: Schema.Types.ObjectId, ref: "User", required: true },
    statement: { type: String, required: true, maxlength: 280 },
    audio: { url: String, publicId: String, duration: Number },
    upvotes: { type: Number, default: 0 },
    downvotes: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ["PENDING", "PUBLISHED", "REJECTED"],
      default: "PENDING",
    },
  },
  { timestamps: true },
);
export const HotTake = models.HotTake || model("HotTake", HotTakeSchema);
