import mongoose from "mongoose";
import { Schema } from "mongoose";

const notificationSchema = new Schema(
  {
    recipientId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },
    recipientType: {
      type: String,
      enum: ["doctor", "admin", "patient"],
      required: true,
    },
    type: {
      type: String,
      enum: ["alert", "system", "info"],
      default: "alert",
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    message: {
      type: String,
      required: true,
      trim: true,
    },
    relatedAlert: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Alert",
    },
    read: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

// Index for efficient querying by recipient
notificationSchema.index({ recipientId: 1, read: 1, createdAt: -1 });

export default mongoose.model("Notification", notificationSchema);
