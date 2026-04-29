import jwt from "jsonwebtoken";
import Admin from "../models/admin.model.js";
import { JWT_SECRET } from "../config/env.js";

export const authAdmin = async (req, res, next) => {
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
    if (!decoded || decoded.role !== "admin") {
      return res.status(401).json({ message: "Unauthorized access" });
    }

    const admin = await Admin.findById(decoded.id);
    if (!admin) {
      return res.status(404).json({ message: "Admin not found" });
    }

    req.user = admin;
    next();
  } catch (error) {
    next(error);
  }
};
