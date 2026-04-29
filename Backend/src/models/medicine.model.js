import mongoose from "mongoose";
const { Schema } = mongoose;

const medicineSchema = new Schema({
  name: { type: String, required: true },
  expiryDate: { type: Date },
  quantity: { type: Number, required: true, default: 0 },
  // unitPrice: { type: Number },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

export default mongoose.model("Medicine", medicineSchema);
