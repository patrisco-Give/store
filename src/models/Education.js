// Mongoose models for Education Hub features
import mongoose from "mongoose";

// Writing Request
const WritingRequestSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  course: { type: String, required: true },
  deadline: { type: Date, required: true },
  attachments: [{ type: String }],
  createdAt: { type: Date, default: Date.now }
});

// Topic (Suggested & AI Generated)
const TopicSchema = new mongoose.Schema({
  course: { type: String, required: true },
  title: { type: String, required: true },
  generated: { type: Boolean, default: false },
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  createdAt: { type: Date, default: Date.now }
});

// Template (Research Templates & Tools)
const TemplateSchema = new mongoose.Schema({
  title: { type: String, required: true },
  type: { type: String, required: true },
  fileUrl: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

// Calendar Event
const CalendarEventSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  title: { type: String, required: true },
  description: { type: String },
  date: { type: Date, required: true },
  isGlobal: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

// Sample Report
const SampleReportSchema = new mongoose.Schema({
  title: { type: String, required: true },
  course: { type: String, required: true },
  level: { type: String, required: true },
  previewUrl: { type: String, required: true },
  downloadUrl: { type: String, required: true },
  isPaid: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

// Study Group
const StudyGroupSchema = new mongoose.Schema({
  course: { type: String, required: true },
  interest: { type: String },
  name: { type: String, required: true },
  members: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  chatLink: { type: String },
  meetingLink: { type: String },
  createdAt: { type: Date, default: Date.now }
});

// Memory Bank (Personal Saved Items)
const MemoryBankSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  title: { type: String, required: true },
  resourceUrl: { type: String },
  type: { type: String },
  createdAt: { type: Date, default: Date.now }
});

export const WritingRequest = mongoose.model("WritingRequest", WritingRequestSchema);
export const Topic = mongoose.model("Topic", TopicSchema);
export const Template = mongoose.model("Template", TemplateSchema);
export const CalendarEvent = mongoose.model("CalendarEvent", CalendarEventSchema);
export const SampleReport = mongoose.model("SampleReport", SampleReportSchema);
export const StudyGroup = mongoose.model("StudyGroup", StudyGroupSchema);
export const MemoryBank = mongoose.model("MemoryBank", MemoryBankSchema);