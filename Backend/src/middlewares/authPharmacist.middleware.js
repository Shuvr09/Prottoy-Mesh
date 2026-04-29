import jwt from "jsonwebtoken";
import Pharmacist from "../models/pharmacist.model.js";
import { JWT_SECRET } from "../config/env.js";

export const authPharmacist = async (req, res, next) => {
  try {
    let token = req.cookies.jwt;

    if (!token && req.headers.authorization) {
      if (
        req.headers.authorization.startsWith("jwt ") ||
        req.headers.authorization.startsWith("Bearer ")
      ) {
        token = req.headers.authorization.split(" ")[1];
      }
    }

    if (!token) {
      return res.status(401).json({ message: "Unauthorized access" });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    if (!decoded || decoded.role !== "pharmacist") {
      return res.status(401).json({ message: "Unauthorized access" });
    }

    const pharmacist = await Pharmacist.findById(decoded.id);
    if (!pharmacist) {
      return res.status(404).json({ message: "Pharmacist not found" });
    }

    if (pharmacist.status !== "approved") {
      return res
        .status(403)
        .json({ message: "Account not approved yet. Please wait for admin approval." });
    }

    req.user = pharmacist;
    next();
  } catch (error) {
    next(error);
  }
};
