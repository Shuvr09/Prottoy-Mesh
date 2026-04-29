import OpenAI from "openai";
import { GEMINI_API_KEY } from "./env.js";

const openai = new OpenAI({
  apiKey: GEMINI_API_KEY,
  baseURL: "https://generativelanguage.googleapis.com/v1beta/openai/",
});

export default openai;
