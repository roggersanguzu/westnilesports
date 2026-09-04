import { Schema, model, models } from "mongoose";
const MediaSchema = new Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, required: true },
    resourceType: {
      type: String,
      enum: ["image", "video", "raw"],
      required: true,
    },
    format: String,
    width: Number,
    height: Number,
    bytes: Number,
    alt: String,
  },
  { _id: false },
);
const ArticleSchema = new Schema(
  {
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true, index: true },
    summary: { type: String, required: true },
    content: { type: String, required: true },
    category: { type: String, required: true, index: true },
    sport: { type: String, index: true },
    tags: [{ type: String, index: true }],
    author: { type: Schema.Types.ObjectId, ref: "User", required: true },
    reviewedBy: { type: Schema.Types.ObjectId, ref: "User" },
    status: {
      type: String,
      enum: ["DRAFT", "IN_REVIEW", "PUBLISHED", "ARCHIVED"],
      default: "DRAFT",
      index: true,
    },
    media: [MediaSchema],
    sourceLinks: [{ name: String, url: String }],
    isFeatured: { type: Boolean, default: false },
    publishedAt: Date,
    views: { type: Number, default: 0 },
  },
  { timestamps: true },
);
export const Article = models.Article || model("Article", ArticleSchema);
