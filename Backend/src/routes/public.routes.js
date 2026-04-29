import express from "express";
import { getPublicStats, getPatientQRData } from "../controllers/public.controller.js";

const router = express.Router();

router.get("/stats", getPublicStats);
router.get("/patient-qr/:nid", getPatientQRData);

export default router;
