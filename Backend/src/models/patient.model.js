import mongoose from "mongoose";
import { Schema } from "mongoose";

const patientSchema = new Schema(
  {
    firstName: {
      type: String,
      required: true,
      trim: true,
    },
    lastName: {
      type: String,
      required: true,
      trim: true,
    },
    nid: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
    },
    dob: {
      type: Date,
      required: true,
    },
    age: {
      type: Number,
      required: true,
      min: 0,
    },
    gender: {
      type: String,
      required: true,
      enum: ["Male", "Female", "Other"],
    },
    bloodGroup: {
      type: String,
      required: true,
      enum: ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"],
    },
    diseases: {
      type: [String],
      default: [],
      enum: [
        "Diabetes",
        "Heart Disease",
        "Hypertension",
        "Asthma",
        "Kidney Disease",
        "Allergy",
        "Cancer",
        "Liver Disease",
        "Thyroid",
        "Other",
      ],
    },
    address: {
      division: { type: String, required: true },
      district: { type: String, required: true },
      upazila: { type: String, required: true },
    },
    password: {
      type: String,
      required: true,
      minlength: 6,
    },
    qrData: {
      type: String,
    },
    allergies: {
      type: [String],
      default: [],
    },
    criticalMeds: {
      type: [String],
      default: [],
    },
    pastHistory: {
      type: String,
      default: "",
    },
    emergencyPhone: {
      type: String,
      default: "",
      trim: true,
    },
    verificationDate: {
      type: Date,
      default: Date.now,
    },
    status: {
      type: String,
      enum: ["active", "suspended"],
      default: "active",
    },
  },
  { timestamps: true }
);

export default mongoose.model("Patient", patientSchema);
