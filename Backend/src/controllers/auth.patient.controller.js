import { generateToken } from "../utils/generateToken.js";
import bcrypt from "bcrypt";
import Patient from "../models/patient.model.js";
import { calculateAge } from "../utils/calculateAge.js";

export const patientSignupHandler = async (req, res, next) => {
  try {
    const {
      firstName,
      lastName,
      nid,
      gender,
      email,
      password,
      phone,
      dateOfBirth,
      bloodGroup,
      diseases,
      address,
    } = req.body;

    // Validate required fields
    if (!firstName || !lastName || !nid || !email || !password || !phone || !dateOfBirth || !bloodGroup || !address) {
      const error = new Error("All required fields must be provided");
      error.statusCode = 400;
      return next(error);
    }

    // Check if user already exists by email or NID
    const existingByEmail = await Patient.findOne({ email });
    if (existingByEmail) {
      const error = new Error("A patient with this email already exists");
      error.statusCode = 400;
      return next(error);
    }

    const existingByNid = await Patient.findOne({ nid });
    if (existingByNid) {
      const error = new Error("A patient with this NID already exists");
      error.statusCode = 400;
      return next(error);
    }

    // Calculate age from DOB
    const dob = new Date(dateOfBirth);
    const age = calculateAge(dob);

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Build QR data (offline-capable JSON string)
    const qrData = JSON.stringify({
      nid,
      name: `${firstName} ${lastName}`,
      bloodGroup,
      diseases: diseases || [],
      criticalMeds: [],
      pastHistory: "",
      emergencyPhone: "",
      verificationDate: new Date(),
    });

    // Create patient
    const patient = new Patient({
      firstName,
      lastName,
      nid,
      gender,
      email,
      phone,
      dob,
      age,
      bloodGroup,
      diseases: diseases || [],
      address,
      password: hashedPassword,
      qrData,
    });

    await patient.save();

    const token = generateToken(patient._id, "patient", res);

    res.status(201).json({
      success: true,
      message: "Patient registered successfully",
      token,
      patient: {
        id: patient._id,
        firstName: patient.firstName,
        lastName: patient.lastName,
        email: patient.email,
        nid: patient.nid,
        bloodGroup: patient.bloodGroup,
      },
    });
  } catch (err) {
    next(err);
  }
};

export const patientLoginHandler = async (req, res, next) => {
  try {
    const { identifier, password } = req.body;

    if (!identifier || !password) {
      const error = new Error("Identifier and password are required");
      error.statusCode = 400;
      return next(error);
    }

    const user = await Patient.findOne({
      $or: [{ nid: identifier }, { email: identifier }],
    });
    if (!user) {
      const error = new Error("Invalid credentials");
      error.statusCode = 404;
      return next(error);
    }

    if (user.status === "suspended") {
      const error = new Error("Your account has been suspended. Contact admin.");
      error.statusCode = 403;
      return next(error);
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      const error = new Error("Invalid credentials");
      error.statusCode = 401;
      return next(error);
    }

    const token = generateToken(user._id, "patient", res);
    res.status(200).json({
      success: true,
      message: "Patient logged in successfully",
      token,
    });
  } catch (err) {
    next(err);
  }
};
