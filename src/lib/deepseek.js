// src/lib/deepseek.js
import OpenAI from 'openai';
import dotenv from 'dotenv';

dotenv.config();

const openai = new OpenAI({
  baseURL: 'https://openrouter.ai/api/v1',
  apiKey: process.env.OPENROUTER_API_KEY, // Use OpenRouter key
  defaultHeaders: {
    'HTTP-Referer': 'https://Givence_book_Store.com', // Optional, helps with rankings
    'X-Title': 'Givax Reading Assistant',  // Optional, display name
  },
});

console.log("🔑 OpenRouter Key Loaded:", process.env.OPENROUTER_API_KEY ? "YES" : "NO");

// Function to handle chat
export async function chatWithDeepSeek(messages) {
  try {
    const completion = await openai.chat.completions.create({
      model: 'deepseek/deepseek-r1:free', // OpenRouter model ID
      messages,
    });
    console.log(completion.choices[0].message);
    if (!completion || !completion.choices || completion.choices.length === 0) {
      throw new Error("No response from DeepSeek");
    }
    return completion.choices[0].message.content;
  } catch (err) {
    console.error("❌ DeepSeek via OpenRouter Error:", err.response?.data || err.message);
    return null;
  }
}

