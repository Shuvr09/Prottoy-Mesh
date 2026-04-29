import jwt from "jsonwebtoken";
import { JWT_SECRET, JWT_EXPIRES_IN } from "../config/env.js";

export const generateToken = (id,role,res) => {
    const token = jwt.sign({ id, role }, JWT_SECRET, {
        expiresIn: JWT_EXPIRES_IN,
    });
    res.cookie("jwt", token, {
        httpOnly: false,       // Allow JS access for cross-origin dev
        secure: false,
        sameSite: "lax",
        maxAge: 24 * 60 * 60 * 1000, // 1 day
    });
    return token;
}

