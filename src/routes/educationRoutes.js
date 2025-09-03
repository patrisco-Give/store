import express from "express";
import { WritingRequest, Topic, Template, CalendarEvent, SampleReport, StudyGroup, MemoryBank } from "../models/Education.js";
import  protectRoute  from "../middleware/auth.middleware.js";
import mongoose from "mongoose";

const router = express.Router();

// 1. Writing Request
router.post("/request", protectRoute, async (req, res) => {
  try {
    const { title, description, course, deadline, attachments } = req.body;
    if (!title || !description || !course || !deadline) {
      return res.status(400).json({ status: "error", message: "Missing required fields", data: null });
    }
    const writingRequest = await WritingRequest.create({
      user: req.user._id,
      title,
      description,
      course,
      deadline,
      attachments: attachments || []
    });
    // TODO: Optional: Send email notification to admin
    res.status(201).json({ status: "success", message: "Request submitted", data: writingRequest });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message, data: null });
  }
});

// 2. Suggested Topics & AI Topic Generator
router.get("/topics", protectRoute, async (req, res) => {
  try {
    const topics = await Topic.find({ generated: false });
    res.json({ status: "success", message: "Curated topics", data: topics });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message, data: null });
  }
});

router.post("/topics/generate", protectRoute, async (req, res) => {
  try {
    const { course } = req.body;
    if (!course) return res.status(400).json({ status: "error", message: "Course required", data: null });
    // TODO: Integrate AI API for topic generation
    const generatedTopics = [
      { course, title: "AI Topic 1" },
      { course, title: "AI Topic 2" },
      { course, title: "AI Topic 3" }
    ];
    const savedTopics = await Topic.insertMany(generatedTopics.map(t => ({ ...t, generated: true, user: req.user._id })));
    res.json({ status: "success", message: "Topics generated", data: savedTopics });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message, data: null });
  }
});

// 3. AI Orientation Assistant
router.post("/assistant", protectRoute, async (req, res) => {
  try {
    const { message, context } = req.body;
    if (!message || !context) return res.status(400).json({ status: "error", message: "Message and context required", data: null });
    // TODO: Integrate AI backend (OpenAI/DeepSeek)
    const aiResponse = "Welcome to orientation!";
    // Save conversation history
    // TODO: Save to DB per user
    res.json({ status: "success", message: "AI response", data: { response: aiResponse, history: [] } });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message, data: null });
  }
});

// 4. Research Templates & Tools
router.get("/templates", protectRoute, async (req, res) => {
  try {
    const templates = await Template.find();
    res.json({ status: "success", message: "Templates listed", data: templates });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message, data: null });
  }
});

// 5. Academic Calendar
router.get("/calendar", protectRoute, async (req, res) => {
  try {
    const globalEvents = await CalendarEvent.find({ isGlobal: true });
    const userEvents = await CalendarEvent.find({ user: req.user._id });
    res.json({ status: "success", message: "Calendar events", data: { global: globalEvents, user: userEvents } });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message, data: null });
  }
});

router.post("/calendar", protectRoute, async (req, res) => {
  try {
    const { title, description, date } = req.body;
    if (!title || !date) return res.status(400).json({ status: "error", message: "Title and date required", data: null });
    const event = await CalendarEvent.create({ user: req.user._id, title, description, date });
    res.status(201).json({ status: "success", message: "Event added", data: event });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message, data: null });
  }
});

router.delete("/calendar/:id", protectRoute, async (req, res) => {
  try {
    const { id } = req.params;
    await CalendarEvent.deleteOne({ _id: id, user: req.user._id });
    res.json({ status: "success", message: "Event removed", data: null });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message, data: null });
  }
});

// 6. Sample Reports Library
router.get("/samples", protectRoute, async (req, res) => {
  try {
    const samples = await SampleReport.find();
    res.json({ status: "success", message: "Sample reports listed", data: samples });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message, data: null });
  }
});

// 7. Study Group Finder
router.get("/groups", protectRoute, async (req, res) => {
  try {
    const groups = await StudyGroup.find();
    res.json({ status: "success", message: "Groups listed", data: groups });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message, data: null });
  }
});

router.post("/groups/join", protectRoute, async (req, res) => {
  try {
    const { groupId } = req.body;
    if (!groupId) return res.status(400).json({ status: "error", message: "Group ID required", data: null });
    const group = await StudyGroup.findById(groupId);
    if (!group) return res.status(404).json({ status: "error", message: "Group not found", data: null });
    if (!group.members.includes(req.user._id)) {
      group.members.push(req.user._id);
      await group.save();
    }
    res.json({ status: "success", message: "Joined group", data: group });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message, data: null });
  }
});

router.post("/groups/create", protectRoute, async (req, res) => {
  try {
    const { course, interest, name, chatLink, meetingLink } = req.body;
    if (!course || !name) return res.status(400).json({ status: "error", message: "Course and name required", data: null });
    const group = await StudyGroup.create({ course, interest, name, chatLink, meetingLink, members: [req.user._id] });
    res.status(201).json({ status: "success", message: "Group created", data: group });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message, data: null });
  }
});

// 8. Personal Memory Bank
router.get("/bank", protectRoute, async (req, res) => {
  try {
    const items = await MemoryBank.find({ user: req.user._id });
    res.json({ status: "success", message: "Saved items listed", data: items });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message, data: null });
  }
});

router.post("/saved", protectRoute, async (req, res) => {
  try {
    const { title, resourceUrl, type } = req.body;
    if (!title) return res.status(400).json({ status: "error", message: "Title required", data: null });
    const item = await MemoryBank.create({ user: req.user._id, title, resourceUrl, type });
    res.status(201).json({ status: "success", message: "Item saved", data: item });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message, data: null });
  }
});

router.delete("/saved/:id", protectRoute, async (req, res) => {
  try {
    const { id } = req.params;
    await MemoryBank.deleteOne({ _id: id, user: req.user._id });
    res.json({ status: "success", message: "Item removed", data: null });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message, data: null });
  }
});

export default router;