import Pharmacist from "../models/pharmacist.model.js";
import bcrypt from "bcrypt";
import { generateToken } from "../utils/generateToken.js";

export const pharmacistSignupHandler = async (req, res, next) => {
  try {
    const {
      name,
      pharmacyName,
      licenseNumber,
      division,
      district,
      upazila,
      fullAddress,
      phone,
      email,
      password,
    } = req.body;

    if (
      !name ||
      !pharmacyName ||
      !licenseNumber ||
      !division ||
      !district ||
      !upazila ||
      !phone ||
      !email ||
      !password
    ) {
      const error = new Error("All required fields must be provided");
      error.statusCode = 400;
      return next(error);
    }

    const existingByEmail = await Pharmacist.findOne({ email });
    if (existingByEmail) {
      const error = new Error("A pharmacist with this email already exists");
      error.statusCode = 400;
      return next(error);
    }

    const existingByLicense = await Pharmacist.findOne({ licenseNumber });
    if (existingByLicense) {
      const error = new Error("A pharmacist with this license number already exists");
      error.statusCode = 400;
      return next(error);
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    // Handle license photo if uploaded
    let licensePhoto = null;
    if (req.file) {
      licensePhoto = `uploads/${req.file.filename}`;
    }

    const pharmacist = new Pharmacist({
      name,
      pharmacyName,
      licenseNumber,
      division,
      district,
      upazila,
      fullAddress,
      phone,
      email,
      password: hashedPassword,
      licensePhoto,
      status: "pending",
    });

    await pharmacist.save();

    res.status(201).json({
      success: true,
      message:
        "Registration submitted successfully. Your account is pending admin approval.",
    });
  } catch (err) {
    next(err);
  }
};

export const pharmacistLoginHandler = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await Pharmacist.findOne({ email });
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

    const token = generateToken(user._id, "pharmacist", res);
    res.status(200).json({
      success: true,
      message: "Pharmacist logged in successfully",
      token,
    });
  } catch (err) {
    next(err);
  }
};
