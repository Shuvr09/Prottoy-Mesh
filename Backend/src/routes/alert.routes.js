import express from "express";
import { authAdmin } from "../middlewares/authAdmin.middleware.js";
import {
  getAlertZoneData,
  getAreaDetail,
  getOutbreakPredictions,
  getActiveAlerts,
  resolveAlert,
  triggerManualAlert,
  notifyDoctorsInArea,
} from "../controllers/alert.controller.js";

const router = express.Router();

// Public routes (no auth required)
router.get("/zones", getAlertZoneData);
router.get("/area/:district", getAreaDetail);
router.get("/predictions", getOutbreakPredictions);

// Admin-only routes
router.get("/active", authAdmin, getActiveAlerts);
router.patch("/resolve/:id", authAdmin, resolveAlert);
router.post("/trigger", authAdmin, triggerManualAlert);
router.post("/notify/:district", authAdmin, notifyDoctorsInArea);

export default router;
