import Doctor from "../models/doctor.model.js";
import bcrypt from "bcrypt";
import { generateToken } from "../utils/generateToken.js";

export const doctorSignupHandler = async (req, res, next) => {
  try {
    const {
      firstName,
      lastName,
      gender,
      bmdcNumber,
      specialization,
      qualification,
      chamberName,
      division,
      district,
      consultationFee,
      phone,
      email,
      password,
    } = req.body;

    if (
      !firstName ||
      !lastName ||
      !gender ||
      !bmdcNumber ||
      !specialization ||
      !qualification ||
      !division ||
      !district ||
      !phone ||
      !email ||
      !password
    ) {
      const error = new Error("All required fields must be provided");
      error.statusCode = 400;
      return next(error);
    }

    const existingByEmail = await Doctor.findOne({ email });
    if (existingByEmail) {
      const error = new Error("A doctor with this email already exists");
      error.statusCode = 400;
      return next(error);
    }

    const existingByBmdc = await Doctor.findOne({ bmdcNumber });
    if (existingByBmdc) {
      const error = new Error("A doctor with this BMDC number already exists");
      error.statusCode = 400;
      return next(error);
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const doctor = new Doctor({
      firstName,
      lastName,
      gender,
      bmdcNumber,
      specialization,
      qualification,
      chamberName,
      division,
      district,
      consultationFee: consultationFee || 0,
      phone,
      email,
      password: hashedPassword,
      status: "pending",
    });

    await doctor.save();

    res.status(201).json({
      success: true,
      message:
        "Registration submitted successfully. Your account is pending admin approval.",
    });
  } catch (err) {
    next(err);
  }
};

export const doctorLoginHandler = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await Doctor.findOne({ email });
    if (!user) {
      const error = new Error("Invalid credentials");
      error.statusCode = 404;
      return next(error);
    }

    if (user.status === "pending") {
      const error = new Error(
        "Your account is pending approval. Please wait for admin approval."
      );
      error.statusCode = 403;
      return next(error);
    }

    if (user.status === "rejected") {
      const error = new Error(
        `Your registration was rejected. Reason: ${user.rejectionReason || "Not specified"}`
      );
      error.statusCode = 403;
      return next(error);
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      const error = new Error("Invalid credentials");
      error.statusCode = 401;
      return next(error);
    }

    const token = generateToken(user._id, "doctor", res);
    res.status(200).json({
      success: true,
      message: "Doctor logged in successfully",
      token,
    });
  } catch (err) {
    next(err);
  }
};
