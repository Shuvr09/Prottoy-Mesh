import express from "express";
import {
  paymentSuccess,
  paymentFail,
  paymentCancel,
} from "../controllers/payment.controller.js";

const router = express.Router();

// Using .all to handle both POST (usual) and GET (sometimes used for redirects)
router.all("/success/:tranId", paymentSuccess);
router.all("/fail/:tranId", paymentFail);
router.all("/cancel/:tranId", paymentCancel);

export default router;
