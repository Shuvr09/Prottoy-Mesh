import express from "express";
import { authDoctor } from "../middlewares/authDoctor.middleware.js";
import { authAdmin } from "../middlewares/authAdmin.middleware.js";
import {
  getNotifications,
  markAsRead,
  markAllAsRead,
} from "../controllers/notification.controller.js";

const router = express.Router();

// Doctor notification routes
router.get("/doctor", authDoctor, getNotifications);
router.patch("/doctor/:id/read", authDoctor, markAsRead);
router.patch("/doctor/read-all", authDoctor, markAllAsRead);

// Admin notification routes
router.get("/admin", authAdmin, getNotifications);
router.patch("/admin/:id/read", authAdmin, markAsRead);
router.patch("/admin/read-all", authAdmin, markAllAsRead);

export default router;
