import express, { request } from "express";
import {
  bookAppointment,
  dashboard,
  getPatientProfile,
  updatePatientProfile,
  requestBed,
  getAvailableDoctors,
  getAppointments,
  updateAppointment,
  getAppointmentById,
  getAllBedsForPatient,
  getAvailableMedicines,
  orderMedicines,
  searchPatientByNid,
} from "../controllers/patient.controller.js";
import { authPatient } from "../middlewares/authPatient.middleware.js";

const router = express.Router();

router.get("/dashboard", authPatient, dashboard);

router.get("/profile", authPatient, getPatientProfile);

router.put("/profile", authPatient, updatePatientProfile);

//appointment booking
router.get("/doctors", authPatient, getAvailableDoctors);
router.post("/appointment", authPatient, bookAppointment);

router.get("/appointment", authPatient, getAppointments);

router.put("/appointment/:appointmentId", authPatient, updateAppointment);

router.get("/appointment/:appointmentId", authPatient, getAppointmentById);

//beds

router.get("/beds", authPatient, getAllBedsForPatient);

router.post("/beds", authPatient, requestBed);

//meds

router.get("/mediciens", authPatient, getAvailableMedicines);
router.post("/order", authPatient, orderMedicines);

export default router;
