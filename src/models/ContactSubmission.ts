import { Schema, model, models } from "mongoose";
const ContactSchema = new Schema(
  {
    senderName: { type: String, required: true },
    senderEmail: { type: String, required: true, index: true },
    subject: { type: String, required: true },
    message: { type: String, required: true },
    attachment: { url: String, publicId: String, resourceType: String },
    status: {
      type: String,
      enum: ["PENDING", "IN_PROGRESS", "RESOLVED"],
      default: "PENDING",
      index: true,
    },
  },
  { timestamps: true },
);
export const ContactSubmission =
  models.ContactSubmission || model("ContactSubmission", ContactSchema);
