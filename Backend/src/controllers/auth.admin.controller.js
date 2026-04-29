import Admin from "../models/admin.model.js";
import bcrypt from "bcrypt";
import { generateToken } from "../utils/generateToken.js";
import {
  ADMIN_SEED_EMAIL,
  ADMIN_SEED_PASSWORD,
  ADMIN_SEED_NAME,
} from "../config/env.js";

// Seed the admin account on first run (if not exists)
export const seedAdmin = async () => {
  try {
    const existing = await Admin.findOne({ email: ADMIN_SEED_EMAIL });
    if (!existing && ADMIN_SEED_EMAIL && ADMIN_SEED_PASSWORD) {
      const hashedPassword = await bcrypt.hash(ADMIN_SEED_PASSWORD, 10);
      const admin = new Admin({
        name: ADMIN_SEED_NAME || "Admin",
        email: ADMIN_SEED_EMAIL,
        password: hashedPassword,
      });
      await admin.save();
      console.log(`Admin seeded: ${ADMIN_SEED_EMAIL}`);
    }
  } catch (err) {
    console.error("Admin seed error:", err.message);
  }
};

export const adminLoginHandler = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const admin = await Admin.findOne({ email });
    if (!admin) {
      const error = new Error("Invalid credentials");
      error.statusCode = 401;
      return next(error);
    }

    const isMatch = await bcrypt.compare(password, admin.password);
    if (!isMatch) {
      const error = new Error("Invalid credentials");
      error.statusCode = 401;
      return next(error);
    }

    const token = generateToken(admin._id, "admin", res);
    res.status(200).json({
      success: true,
      message: "Admin logged in successfully",
      token,
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
      },
    });
  } catch (err) {
    next(err);
  }
};
