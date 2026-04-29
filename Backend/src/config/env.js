/* eslint-disable no-undef */
import dotenv from "dotenv";

dotenv.config();

export const PORT = process.env.PORT;
export const DB_URI = process.env.DB_URI;
export const JWT_SECRET = process.env.JWT_SECRET;
export const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN;
export const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
export const STORE_ID = process.env.STORE_ID;
export const STORE_PASSWORD = process.env.STORE_PASSWORD;
export const IS_LIVE = process.env.IS_LIVE === "true";
export const ADMIN_SEED_EMAIL = process.env.ADMIN_SEED_EMAIL;
export const ADMIN_SEED_PASSWORD = process.env.ADMIN_SEED_PASSWORD;
export const ADMIN_SEED_NAME = process.env.ADMIN_SEED_NAME;
