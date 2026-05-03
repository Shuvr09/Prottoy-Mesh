import mongoose from "mongoose";
import { Schema } from "mongoose";

const alertSchema = new Schema(
  {
    area: {
      type: String,
      required: true,
      trim: true,
    },
    division: {
      type: String,
      required: true,
      trim: true,
    },
    disease: {
      type: String,
      required: true,
      trim: true,
    },
    percentage: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    level: {
      type: String,
      enum: ["watch", "warning", "critical"],
      required: true,
    },
    status: {
      type: String,
      enum: ["active", "resolved"],
      default: "active",
    },
    triggeredAt: {
      type: Date,
      default: Date.now,
    },
    resolvedAt: {
      type: Date,
    },
    resolvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin",
    },
    isManual: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

// Index for efficient querying by area + disease + status
alertSchema.index({ area: 1, disease: 1, status: 1 });
alertSchema.index({ status: 1, triggeredAt: -1 });

export default mongoose.model("Alert", alertSchema);
