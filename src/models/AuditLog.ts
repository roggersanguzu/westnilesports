import { Schema, model, models } from "mongoose";
const AuditLogSchema = new Schema(
  {
    actor: { type: Schema.Types.ObjectId, ref: "User", required: true },
    action: { type: String, required: true, index: true },
    targetType: String,
    targetId: String,
    metadata: { type: Schema.Types.Mixed },
    ip: String,
    userAgent: String,
  },
  { timestamps: true },
);
export const AuditLog = models.AuditLog || model("AuditLog", AuditLogSchema);
