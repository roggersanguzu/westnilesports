import { Schema, model, models } from "mongoose";
const SourceSnapshotSchema = new Schema(
  {
    sourceId: { type: String, required: true, index: true },
    name: { type: String, required: true },
    url: { type: String, required: true },
    status: {
      type: String,
      enum: ["AVAILABLE", "DEGRADED", "UNAVAILABLE"],
      required: true,
      index: true,
    },
    httpStatus: Number,
    responseMs: Number,
    checkedAt: { type: Date, required: true, index: true },
    error: String,
  },
  { timestamps: true },
);
SourceSnapshotSchema.index({ sourceId: 1, checkedAt: -1 });
SourceSnapshotSchema.index({ checkedAt: 1 }, { expireAfterSeconds: 2592000 });
export const SourceSnapshot =
  models.SourceSnapshot || model("SourceSnapshot", SourceSnapshotSchema);
