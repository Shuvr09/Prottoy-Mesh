import express from "express";
import { authPharmacist } from "../middlewares/authPharmacist.middleware.js";
import {
  getPharmacistProfile,
  updatePharmacistProfile,
  getPharmacistDashboard,
} from "../controllers/pharmacist.controller.js";
import { searchPatientByNid } from "../controllers/patient.controller.js";

const router = express.Router();

router.get("/profile", authPharmacist, getPharmacistProfile);
router.put("/profile", authPharmacist, updatePharmacistProfile);
router.get("/dashboard", authPharmacist, getPharmacistDashboard);

// Search patient by NID
router.get("/patient/search", authPharmacist, searchPatientByNid);

export default router;
