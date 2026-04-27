import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const markAsViewed = mutation({
  args: {
    assignmentId: v.id("assignments"),
    studentId: v.id("users"),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("submissions")
      .withIndex("by_assignment_and_student", (q) => 
        q.eq("assignmentId", args.assignmentId).eq("studentId", args.studentId)
      )
      .unique();

    if (!existing) {
      await ctx.db.insert("submissions", {
        assignmentId: args.assignmentId,
        studentId: args.studentId,
        viewedAt: Date.now(),
        status: "viewed",
        redoCount: 0,
      });
    } else if (existing.status === "viewed" && !existing.viewedAt) {
        await ctx.db.patch(existing._id, { viewedAt: Date.now() });
    }
    return null;
  },
});

export const submitWork = mutation({
  args: {
    assignmentId: v.id("assignments"),
    studentId: v.id("users"),
    answers: v.optional(v.string()),
    attachedFileUrl: v.optional(v.string()),
  },
  returns: v.id("submissions"),
  handler: async (ctx, args) => {
    // Check if submission already exists (for redos)
    const existing = await ctx.db
      .query("submissions")
      .withIndex("by_assignment_and_student", (q) => 
        q.eq("assignmentId", args.assignmentId).eq("studentId", args.studentId)
      )
      .unique();

    if (existing) {
      await ctx.db.patch(existing._id, {
        answers: args.answers,
        attachedFileUrl: args.attachedFileUrl,
        submittedAt: Date.now(),
        status: "submitted",
        redoCount: existing.status === "redo_requested" ? existing.redoCount + 1 : existing.redoCount,
      });
      return existing._id;
    }

    return await ctx.db.insert("submissions", {
      assignmentId: args.assignmentId,
      studentId: args.studentId,
      answers: args.answers,
      attachedFileUrl: args.attachedFileUrl,
      submittedAt: Date.now(),
      status: "submitted",
      redoCount: 0,
    });
  },
});

export const gradeWork = mutation({
  args: {
    submissionId: v.id("submissions"),
    score: v.number(),
    feedback: v.string(),
    status: v.union(v.literal("graded"), v.literal("redo_requested")),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const submission = await ctx.db.get(args.submissionId);
    if (!submission) throw new Error("Submission not found");

    const assignment = await ctx.db.get(submission.assignmentId);

    let gradeCategory: "well_done" | "average" | "poorly_done" = "average";
    if (assignment) {
      const percentage = (args.score / assignment.maxScore) * 100;
      if (percentage >= 80) gradeCategory = "well_done";
      else if (percentage < 40) gradeCategory = "poorly_done";
    }

    await ctx.db.patch(args.submissionId, {
      score: args.score,
      teacherFeedback: args.feedback,
      status: args.status,
      gradeCategory,
    });

    // Notify student
    await ctx.db.insert("notifications", {
      userId: submission.studentId,
      message: args.status === "graded" 
        ? `Your assignment "${assignment?.title}" has been graded.` 
        : `Redo requested for "${assignment?.title}". Check feedback.`,
      type: args.status === "graded" ? "graded" : "redo_request",
      isRead: false,
    });

    return null;
  },
});

export const listSubmissions = query({
  args: { assignmentId: v.id("assignments") },
  returns: v.array(v.object({
    _id: v.id("submissions"),
    studentName: v.string(),
    regNumber: v.string(),
    submittedAt: v.optional(v.number()),
    status: v.string(),
    score: v.optional(v.number()),
    redoCount: v.number(),
  })),
  handler: async (ctx, args) => {
    const submissions = await ctx.db
      .query("submissions")
      .withIndex("by_assignment", (q) => q.eq("assignmentId", args.assignmentId))
      .collect();

    return await Promise.all(
      submissions.map(async (s) => {
        const student = await ctx.db.get(s.studentId);
        return {
          _id: s._id,
          studentName: student?.name || "Unknown",
          regNumber: student?.regNumber || "N/A",
          submittedAt: s.submittedAt,
          status: s.status,
          score: s.score,
          redoCount: s.redoCount,
        };
      })
    );
  },
});

export const getSubmissionDetails = query({
  args: { submissionId: v.id("submissions") },
  returns: v.object({
    _id: v.id("submissions"),
    studentName: v.string(),
    answers: v.optional(v.string()),
    attachedFileUrl: v.optional(v.string()),
    status: v.string(),
    score: v.optional(v.number()),
    feedback: v.optional(v.string()),
    submittedAt: v.optional(v.number()),
  }),
  handler: async (ctx, args) => {
    const s = await ctx.db.get(args.submissionId);
    if (!s) throw new Error("Submission not found");
    const student = await ctx.db.get(s.studentId);

    return {
      _id: s._id,
      studentName: student?.name || "Unknown",
      answers: s.answers,
      attachedFileUrl: s.attachedFileUrl,
      status: s.status,
      score: s.score,
      feedback: s.teacherFeedback,
      submittedAt: s.submittedAt,
    };
  },
});
