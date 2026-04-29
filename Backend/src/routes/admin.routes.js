import express from "express";
import { authAdmin } from "../middlewares/authAdmin.middleware.js";
import {
  getPendingPharmacists,
  getPendingDoctors,
  getAllUsers,
  approveUser,
  rejectUser,
  getBedRequests,
  viewBeds,
  allocateBed,
  dischargeBed,
  getAllMedicines,
  addMedicine,
  updateMedicine,
  getOrders,
  getOrderById,
  updateOrderStatus,
  denyBedRequest,
} from "../controllers/admin.controller.js";

const router = express.Router();

// All admin routes require authentication
router.use(authAdmin);

// User management / approvals
router.get("/pending-pharmacists", getPendingPharmacists);
router.get("/pending-doctors", getPendingDoctors);
router.get("/users", getAllUsers);
router.patch("/approve/:id", approveUser);
router.patch("/reject/:id", rejectUser);

// Bed management
router.get("/beds", viewBeds);
router.get("/beds/request", getBedRequests);
router.post("/beds/allocate", allocateBed);
router.put("/beds/discharge", dischargeBed);
router.put("/beds/deny", denyBedRequest);

// Medicine management
router.get("/medicine", getAllMedicines);
router.post("/medicine", addMedicine);
router.put("/medicine/:medicineId", updateMedicine);

// Order management
router.get("/orders", getOrders);
router.get("/orders/:orderId", getOrderById);
router.put("/orders/:orderId", updateOrderStatus);

export default router;
