import { Schema, model, models } from "mongoose";
const ContactSchema = new Schema(
  {
    revision:{type:Number,default:0},
    adminNotes:{type:String,default:""},
    changes:[{actor:Schema.Types.ObjectId,at:Date,before:Schema.Types.Mixed,after:Schema.Types.Mixed}],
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
