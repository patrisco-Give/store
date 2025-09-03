import express from "express";
import { matchFAQ, generateSystemPrompt } from "../lib/knowledgeBase.js";
import { chatWithDeepSeek } from "../lib/deepseek.js"; // ✅ Named import

const router = express.Router();

router.post("/ask", async (req, res) => {
  try {
    const { question, history = [] } = req.body;

    if (!question) return res.status(400).json({ error: "Question is required" });

    // 1. Check local FAQ
    const faqMatch = matchFAQ(question);
    if (faqMatch) {
      return res.json({
        reply: faqMatch.a,
        source: "faq"
      });
    }

    // 2. AI fallback using system prompt
    const systemPrompt = generateSystemPrompt();
    const messages = [
      { role: "system", content: systemPrompt },
      ...history,
      { role: "user", content: question }
    ];

    // ✅ Use the function correctly
    const aiReply = await chatWithDeepSeek(messages);

    return res.json({
      reply: aiReply || "🤔 I couldn't find an answer. Please contact support.",
      source: "ai"
    });

  } catch (error) {
    console.error("Assistant error:", error);
    return res.status(500).json({ error: "Server error" });
  }
});

export default router;
