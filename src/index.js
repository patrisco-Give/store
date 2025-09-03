import express from "express";
import cors from "cors";
import "dotenv/config";
import job from "./lib/cron.js";

import authRoutes from "./routes/authRoutes.js";
import bookRoutes from "./routes/bookRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import reviewRoutes from "./routes/reviewRoutes.js";
import deepseekChatRoute from "./routes/deepseekRoute.js";
import assistantRoutes from "./routes/assistantRoutes.js";
import educationRoutes from "./routes/educationRoutes.js";
import { connectDB } from "./lib/db.js";

const app = express();
const PORT = process.env.PORT || 3000;

// Start cron job
job.start();

// Middleware
app.use(express.json({ limit: "100mb" }));
app.use(cors());

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/books", bookRoutes);
app.use("/api/users", userRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/chat", deepseekChatRoute);
app.use("/api/assistant", assistantRoutes);
app.use("/api/education", educationRoutes);

// Connect DB and start server
connectDB()
  .then(() => {
    // Remove app.listen for Vercel compatibility
  })
  .catch((err) => {
    console.error("❌ Failed to connect to DB:", err.message);
    // Remove process.exit for Vercel compatibility
  });
// Export the Express app for Vercel
export default app;
