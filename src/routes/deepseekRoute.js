// src/routes/deepseekRoute.js
import express from "express";
import { chatWithDeepSeek } from "../lib/deepseek.js";

const router = express.Router();

/**
 * @route   POST /api/chat
 * @desc    Chat with DeepSeek AI via OpenRouter
 * @access  Public (but you can secure with auth middleware)
 */
router.post("/", async (req, res) => {
  try {
    const { messages, context = "general" } = req.body;

    // Validate messages
    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({
        success: false,
        error: "Invalid request. 'messages' must be a non-empty array.",
      });
    }

    console.log("🟢 Incoming AI Chat Request:", messages[messages.length - 1]);

    // Set system prompt based on context
    let systemPrompt = "You are a helpful assistant.";

    if (context === "orientation") {
      systemPrompt = `
        You are an academic assistant dedicated to helping students understand research, write projects and reports, and choose suitable academic topics.
        Always provide helpful, structured, and motivating answers for students. Keep answers focused on education and clarity.
      `;
    }

    // Combine system prompt with existing messages
    const formattedMessages = [
      { role: "system", content: systemPrompt.trim() },
      ...messages,
    ];

    // Call DeepSeek AI via helper
    const reply = await chatWithDeepSeek(formattedMessages);

    if (!reply) {
      console.error("❌ No response from DeepSeek AI");
      return res.status(502).json({
        success: false,
        error: "Failed to get a response from DeepSeek AI.",
      });
    }

    res.json({
      success: true,
      reply,
    });
  } catch (error) {
    console.error("🔥 DeepSeek Route Error:", error);
    res.status(500).json({
      success: false,
      error: "Internal server error. Please try again later.",
    });
  }
});

export default router;
