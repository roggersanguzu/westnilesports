import { Schema, model, models } from "mongoose";
const IngestedItemSchema = new Schema(
  {
    externalId: { type: String, required: true, unique: true, index: true },
    sourceId: { type: String, required: true, index: true },
    type: { type: String, enum: ["ARTICLE", "IMAGE", "MATCH"], required: true },
    title: String,
    excerpt: String,
    url: String,
    imageUrl: String,
    publishedAt: Date,
    payload: { type: Schema.Types.Mixed },
    reviewStatus: {
      type: String,
      enum: ["PENDING", "APPROVED", "REJECTED"],
      default: "PENDING",
      index: true,
    },
  },
  { timestamps: true },
);
export const IngestedItem =
  models.IngestedItem || model("IngestedItem", IngestedItemSchema);
