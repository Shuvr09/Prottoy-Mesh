import express from "express";
import {
  doctorLoginHandler,
  doctorSignupHandler,
} from "../controllers/auth.doctor.controller.js";
import {
  patientSignupHandler,
  patientLoginHandler,
} from "../controllers/auth.patient.controller.js";
import {
  pharmacistSignupHandler,
  pharmacistLoginHandler,
} from "../controllers/auth.pharmacist.controller.js";
import { adminLoginHandler } from "../controllers/auth.admin.controller.js";
import upload from "../config/uploadPhoto.utils.js";

const router = express.Router();

// Patient routes
router.post("/register/patient", patientSignupHandler);
router.post("/signin/patient", patientLoginHandler);

// Doctor routes
router.post("/register/doctor", upload.single("photo"), doctorSignupHandler);
router.post("/signin/doctor", doctorLoginHandler);

// Pharmacist routes
router.post(
  "/register/pharmacist",
  upload.single("licensePhoto"),
  pharmacistSignupHandler
);
router.post("/signin/pharmacist", pharmacistLoginHandler);

// Admin routes
router.post("/signin/admin", adminLoginHandler);

export default router;
