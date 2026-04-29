import express from "express";
const router = express.Router();
import { generateResponse } from "../controllers/openai.controller.js";

router.post("/medicine", generateResponse);

export default router;
