import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from "dotenv";

dotenv.config();

const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
  console.warn(
    "Warning: GEMINI_API_KEY is not set. AI features will not work.",
  );
}

const genAI = new GoogleGenerativeAI(apiKey || "");

// Using gemini-2.0-flash-exp which is the latest available model
export const geminiModel = genAI.getGenerativeModel({
  model: "gemini-2.0-flash-exp",
});

export default genAI;
