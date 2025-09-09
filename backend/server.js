import express from "express";
import cors from "cors";
import fetch from "node-fetch";
import OpenAI from "openai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Manual fallback answers
const manualResponses = {
  hi: "Hello! How can I assist you today?",
  hello: "Hi there! I am your friendly bot.",
  "how are you": "I am a bot, so always running smoothly! 😄",
};

// Hugging Face fallback
async function huggingFaceFallback(input) {
  try {
    const res = await fetch("https://api-inference.huggingface.co/models/gpt2", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.HF_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ inputs: input }),
    });

    const data = await res.json();
    if (data && data[0] && data[0].generated_text) {
      return data[0].generated_text;
    } else {
      throw new Error("HF invalid response");
    }
  } catch (err) {
    console.error("Hugging Face fallback error:", err.message);
    return null;
  }
}

// Chat endpoint
app.post("/api/chat", async (req, res) => {
  const { input } = req.body;
  if (!input || input.trim() === "") {
    return res.status(400).json({ error: "No input provided" });
  }

  // Try OpenAI
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [{ role: "user", content: input }],
      max_tokens: 150,
    });

    const botResponse = response.choices[0].message.content.trim();
    return res.json({ response: botResponse });
  } catch (err) {
    console.error("OpenAI failed:", err.message);
  }

  // Try Hugging Face
  const hfResponse = await huggingFaceFallback(input);
  if (hfResponse) {
    return res.json({ response: hfResponse });
  }

  // Manual fallback
  const lowerInput = input.toLowerCase();
  const manualResponse = manualResponses[lowerInput] || "Sorry, I cannot answer that right now.";
  res.json({ response: manualResponse });
});

// Health check
app.get("/", (req, res) => {
  res.send("Backend running ✅");
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
