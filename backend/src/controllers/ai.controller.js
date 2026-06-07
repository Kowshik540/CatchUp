/**
 * AI Assistant Controller
 *
 * Uses OpenAI-compatible API (or free alternatives).
 * Falls back gracefully if no API key is configured.
 */
import { ENV } from "../lib/env.js";
import logger from "../lib/logger.js";

const AI_API_KEY = ENV.OPENAI_API_KEY || ENV.AI_API_KEY;
const AI_BASE_URL = ENV.AI_BASE_URL || "https://api.openai.com/v1";
const AI_MODEL = ENV.AI_MODEL || "gpt-3.5-turbo";

// Generic fetch to AI API
async function callAI(messages, maxTokens = 500) {
  if (!AI_API_KEY) {
    throw new Error("AI API key not configured. Add OPENAI_API_KEY to your .env");
  }

  const response = await fetch(`${AI_BASE_URL}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${AI_API_KEY}`,
    },
    body: JSON.stringify({
      model: AI_MODEL,
      messages,
      max_tokens: maxTokens,
      temperature: 0.7,
    }),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`AI API error: ${err}`);
  }

  const data = await response.json();
  return data.choices[0]?.message?.content || "";
}

// POST /api/ai/chat — general AI assistant chat
export const aiChat = async (req, res) => {
  try {
    const { message, history = [] } = req.body;

    if (!message?.trim()) {
      return res.status(400).json({ message: "Message required" });
    }

    const systemPrompt = `You are CatchUp AI, a helpful assistant built into the CatchUp communication platform.
You help users with:
- Writing and communication
- Code questions and explanations  
- Summarizing content
- Answering questions
- General productivity tasks

Keep responses concise and helpful. Format code with markdown code blocks.`;

    const messages = [
      { role: "system", content: systemPrompt },
      ...history.slice(-10).map((h) => ({ role: h.role, content: h.content })),
      { role: "user", content: message.trim() },
    ];

    const reply = await callAI(messages, 800);
    res.status(200).json({ reply });
  } catch (error) {
    logger.error("aiChat", { error: error.message });
    if (error.message.includes("not configured")) {
      return res.status(503).json({
        message: "AI not configured",
        reply: "The AI assistant is not configured yet. Please add an OPENAI_API_KEY to the backend .env file.",
      });
    }
    res.status(500).json({ message: "AI request failed", reply: "Sorry, I couldn't process that request." });
  }
};

// POST /api/ai/summarize — summarize a block of text/messages
export const summarize = async (req, res) => {
  try {
    const { text, type = "messages" } = req.body;

    if (!text?.trim()) return res.status(400).json({ message: "Text required" });
    if (text.length > 8000) return res.status(400).json({ message: "Text too long (max 8000 chars)" });

    const prompt =
      type === "messages"
        ? `Summarize the following chat conversation in 2-3 sentences. Be concise and capture key topics:\n\n${text}`
        : `Summarize the following text concisely:\n\n${text}`;

    const reply = await callAI([{ role: "user", content: prompt }], 300);
    res.status(200).json({ summary: reply });
  } catch (error) {
    logger.error("summarize", { error: error.message });
    if (error.message.includes("not configured")) {
      return res.status(503).json({ message: "AI not configured", summary: "AI features require an API key." });
    }
    res.status(500).json({ message: "Summarization failed" });
  }
};

// POST /api/ai/translate
export const translate = async (req, res) => {
  try {
    const { text, targetLanguage = "English" } = req.body;

    if (!text?.trim()) return res.status(400).json({ message: "Text required" });

    const prompt = `Translate the following text to ${targetLanguage}. Return only the translation, no explanation:\n\n${text}`;
    const reply = await callAI([{ role: "user", content: prompt }], 400);
    res.status(200).json({ translation: reply });
  } catch (error) {
    logger.error("translate", { error: error.message });
    if (error.message.includes("not configured")) {
      return res.status(503).json({ message: "AI not configured", translation: "AI features require an API key." });
    }
    res.status(500).json({ message: "Translation failed" });
  }
};

// POST /api/ai/improve — grammar correction / rewrite
export const improveText = async (req, res) => {
  try {
    const { text, mode = "grammar" } = req.body;
    // mode: "grammar" | "formal" | "casual" | "shorter" | "longer"

    if (!text?.trim()) return res.status(400).json({ message: "Text required" });

    const modeInstructions = {
      grammar: "Fix grammar and spelling errors while keeping the original tone and meaning",
      formal: "Rewrite in a professional, formal tone",
      casual: "Rewrite in a casual, friendly tone",
      shorter: "Make this more concise without losing meaning",
      longer: "Expand this with more detail and context",
    };

    const instruction = modeInstructions[mode] || modeInstructions.grammar;
    const prompt = `${instruction}. Return only the improved text:\n\n${text}`;
    const reply = await callAI([{ role: "user", content: prompt }], 500);
    res.status(200).json({ improved: reply });
  } catch (error) {
    logger.error("improveText", { error: error.message });
    if (error.message.includes("not configured")) {
      return res.status(503).json({ message: "AI not configured", improved: text });
    }
    res.status(500).json({ message: "Text improvement failed" });
  }
};

// POST /api/ai/smart-replies — suggest 3 quick replies to a message
export const smartReplies = async (req, res) => {
  try {
    const { message, context = "" } = req.body;

    if (!message?.trim()) return res.status(400).json({ message: "Message required" });

    const prompt = `Given this message in a chat app: "${message}"${context ? `\nContext: ${context}` : ""}

Suggest 3 short, natural reply options. Format as JSON array of strings only, like: ["reply 1", "reply 2", "reply 3"]`;

    const reply = await callAI([{ role: "user", content: prompt }], 150);

    let suggestions = [];
    try {
      const match = reply.match(/\[.*\]/s);
      if (match) suggestions = JSON.parse(match[0]);
    } catch {
      suggestions = ["Sure!", "Got it 👍", "Thanks for letting me know"];
    }

    res.status(200).json({ suggestions: suggestions.slice(0, 3) });
  } catch (error) {
    logger.error("smartReplies", { error: error.message });
    if (error.message.includes("not configured")) {
      return res.status(503).json({ suggestions: ["Sure!", "Got it 👍", "Thanks!"] });
    }
    res.status(500).json({ suggestions: [] });
  }
};
