import SSLCommerzPayment from "sslcommerz-lts";
import Patient from "../models/patient.model.js";
import { STORE_ID, STORE_PASSWORD, IS_LIVE } from "../config/env.js";

export const paymentSuccess = async (req, res, next) => {
  try {
    const { tranId } = req.params;
    console.log("Payment Success Callback for TranID:", tranId); // Debug log
    const patient = await Patient.findOne({ transactionId: tranId });
    if (!patient) {
        console.error("Patient not found for TranID:", tranId);
        return res.status(404).json({ message: "Patient not found" });
    }

    patient.paymentStatus = "Paid";
    await patient.save();

    // Redirect to frontend success page
    res.redirect(`http://localhost:3000/signup/patient?payment_status=success&payment_id=${tranId}&step=3`);
  } catch (error) {
    console.error("Payment Success Error:", error);
    next(error);
  }
};

export const paymentFail = async (req, res, next) => {
  try {
    const { tranId } = req.params;
    console.log("Payment Fail Callback for TranID:", tranId); // Debug log
    const patient = await Patient.findOne({ transactionId: tranId });
    if (patient) {
        patient.paymentStatus = "Failed";
        await patient.save();
    }
     // Redirect to frontend fail page
    res.redirect(`http://localhost:3000/signup/patient?payment_status=failed&step=2`);
  } catch (error) {
    console.error("Payment Fail Error:", error);
    next(error);
  }
};

export const paymentCancel = async (req, res, next) => {
  try {
     const { tranId } = req.params;
     console.log("Payment Cancel Callback for TranID:", tranId); // Debug log
      const patient = await Patient.findOne({ transactionId: tranId });
    if (patient) {
        patient.paymentStatus = "Failed"; // Or separate 'Cancelled' status if desired
        await patient.save();
    }
     // Redirect to frontend cancel page
    res.redirect(`http://localhost:3000/signup/patient?payment_status=cancelled&step=2`);
  } catch (error) {
     console.error("Payment Cancel Error:", error);
     next(error);
  }
};
