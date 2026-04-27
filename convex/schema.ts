import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  users: defineTable({
    name: v.string(),
    regNumber: v.string(), // Registration number for teachers/students
    email: v.string(),
    password: v.string(), // In a real app, this would be hashed
    role: v.union(v.literal("admin"), v.literal("teacher"), v.literal("student")),
    classId: v.optional(v.id("classes")),
    isActive: v.boolean(),
  })
    .index("by_regNumber", ["regNumber"])
    .index("by_role", ["role"]),

  classes: defineTable({
    name: v.string(), // e.g., Form 1A
    level: v.string(),
    stream: v.string(),
  }),

  subjects: defineTable({
    name: v.string(),
    classId: v.id("classes"),
    teacherId: v.id("users"),
  }).index("by_teacher", ["teacherId"]),

  assignments: defineTable({
    title: v.string(),
    description: v.string(),
    subjectId: v.id("subjects"),
    teacherId: v.id("users"),
    classId: v.id("classes"),
    dueDate: v.number(), // Timestamp
    isDownloadableOnly: v.boolean(),
    allowFileAttachment: v.boolean(),
    maxScore: v.number(),
    instructionsPdfUrl: v.optional(v.string()),
    attachmentId: v.optional(v.id("_storage")),
    status: v.union(v.literal("draft"), v.literal("published"), v.literal("closed")),
  }).index("by_class", ["classId"])
    .index("by_class_and_status", ["classId", "status"])
    .index("by_teacher", ["teacherId"]),

  submissions: defineTable({
    assignmentId: v.id("assignments"),
    studentId: v.id("users"),
    submittedAt: v.optional(v.number()),
    viewedAt: v.optional(v.number()),
    answers: v.optional(v.string()), // JSON string or text
    attachedFileUrl: v.optional(v.string()),
    score: v.optional(v.number()),
    gradeCategory: v.optional(v.union(v.literal("well_done"), v.literal("average"), v.literal("poorly_done"))),
    teacherFeedback: v.optional(v.string()),
    status: v.union(v.literal("viewed"), v.literal("submitted"), v.literal("graded"), v.literal("redo_requested")),
    redoCount: v.number(),
  }).index("by_assignment", ["assignmentId"])
    .index("by_assignment_and_student", ["assignmentId", "studentId"]),

  notifications: defineTable({
    userId: v.id("users"),
    message: v.string(),
    type: v.union(v.literal("redo_request"), v.literal("graded"), v.literal("new_assignment"), v.literal("reminder")),
    isRead: v.boolean(),
  }).index("by_user", ["userId"]),

  revisionMaterials: defineTable({
    title: v.string(),
    description: v.string(),
    teacherId: v.id("users"),
    subjectId: v.optional(v.id("subjects")),
    classId: v.optional(v.id("classes")), // If null, it's school-wide
    attachmentId: v.id("_storage"),
    visibility: v.union(v.literal("class"), v.literal("school")),
  }).index("by_class", ["classId"])
    .index("by_teacher", ["teacherId"])
    .index("by_visibility", ["visibility"]),
});
