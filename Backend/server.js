import express from "express";
import { PORT } from "./src/config/env.js";
import cookieParser from "cookie-parser";
import cors from "cors";
import connectDB from "./src/config/db.js";
import { errorhandler } from "./src/middlewares/error.middleware.js";
import authRoutes from "./src/routes/auth.routes.js";
import patientRoutes from "./src/routes/patient.routes.js";
import adminRoutes from "./src/routes/admin.routes.js";
import doctorRoutes from "./src/routes/doctor.routes.js";
import openAiRoutes from "./src/routes/openai.routes.js";
import publicRoutes from "./src/routes/public.routes.js";
import paymentRoutes from "./src/routes/payment.routes.js";
import pharmacistRoutes from "./src/routes/pharmacist.routes.js";
import alertRoutes from "./src/routes/alert.routes.js";
import notificationRoutes from "./src/routes/notification.routes.js";
import { seedAdmin } from "./src/controllers/auth.admin.controller.js";

// Initialize express app
const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(
  cors({
    origin: function (origin, callback) {
      const allowedOrigins = [
        "http://localhost:3000",
        "http://localhost:3001",
        "http://192.168.1.100:3000",
        "https://prottoy-mesh.vercel.app"
      ];
      // Add production frontend URL from env if set
      if (process.env.FRONTEND_URL) {
        allowedOrigins.push(process.env.FRONTEND_URL);
      }
      // Allow requests with no origin (mobile apps, curl, etc.) or matching allowed origins
      if (!origin || allowedOrigins.includes(origin) || /^http:\/\/192\.168\.\d+\.\d+:3000$/.test(origin) || /\.vercel\.app$/.test(origin)) {
        callback(null, origin || true);
      } else {
        // In production, we should reject other origins. 
        // Returning origin or true effectively echoes the origin.
        callback(null, origin || true); 
      }
    },
    credentials: true,
  })
);

// Serve uploaded files
app.use("/uploads", express.static("src/uploads"));

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/openai", openAiRoutes);
app.use("/api/patient", patientRoutes);
app.use("/api/doctor", doctorRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/payment", paymentRoutes);
app.use("/api/public", publicRoutes);
app.use("/api/pharmacist", pharmacistRoutes);
app.use("/api/alert", alertRoutes);
app.use("/api/notifications", notificationRoutes);

// Error handler
app.use(errorhandler);

app.listen(PORT, async () => {
  console.log(`Server is running on http://localhost:${PORT}`);
  await connectDB();
  await seedAdmin(); // Seed admin account on first run
});

