import { Schema, model, models } from "mongoose";

const LocalizedSchema = new Schema({ title: String, summary: String, content: [String] }, { _id: false });
const ContentEntrySchema = new Schema({
  kind: { type: String, enum: ["HOMEPAGE", "SECTION", "SPORT", "COMPETITION", "TEAM", "VENUE", "FEATURE", "BADGE", "STORY"], required: true, index: true },
  slug: { type: String, required: true },
  title: { type: String, required: true },
  eyebrow: String,
  summary: { type: String, required: true },
  content: [String],
  image: { url: String, publicId: String, alt: String, credit: String, license: String },
  facts: [String],
  related: [{ label: String, href: String }],
  translations: { lg: LocalizedSchema, fr: LocalizedSchema, ar: LocalizedSchema },
  status: { type: String, enum: ["DRAFT", "PUBLISHED", "ARCHIVED"], default: "DRAFT", index: true },
  publishedAt: Date,
  revision: {type:Number,default:0},
  changes: [{actor:Schema.Types.ObjectId,at:Date,before:Schema.Types.Mixed,after:Schema.Types.Mixed}],
  updatedBy: { type: Schema.Types.ObjectId, ref: "User" },
}, { timestamps: true });
ContentEntrySchema.index({ kind: 1, slug: 1 }, { unique: true });
export const ContentEntry = models.ContentEntry || model("ContentEntry", ContentEntrySchema);
