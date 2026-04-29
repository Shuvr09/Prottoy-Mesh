import mongoose from "mongoose";
const { Schema } = mongoose;

const orderSchema = new Schema({
  patientId: { type: Schema.Types.ObjectId, ref: "Patient", required: true },

  orderDate: { type: Date, default: Date.now },
  status: {
    type: String,
    enum: ["pending", "completed", "cancelled"],
    default: "pending",
  },
  // totalAmount: { type: Number, required: true },
  items: [
    {
      medicineName: { type: String, required: true },
      quantity: { type: Number, required: true },
      // unitPrice: { type: Number, required: true },
    },
  ],
});

const Order = mongoose.model("Order", orderSchema);
export default Order;
