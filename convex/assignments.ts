import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const createAssignment = mutation({
  args: {
    title: v.string(),
    description: v.string(),
    subjectId: v.id("subjects"),
    teacherId: v.id("users"),
    classId: v.id("classes"),
    dueDate: v.number(),
    isDownloadableOnly: v.boolean(),
    allowFileAttachment: v.boolean(),
    maxScore: v.number(),
    status: v.union(v.literal("draft"), v.literal("published"), v.literal("closed")),
    attachmentId: v.optional(v.id("_storage")),
  },
  returns: v.id("assignments"),
  handler: async (ctx, args) => {
    const { attachmentId, ...rest } = args;
    const assignmentId = await ctx.db.insert("assignments", {
      ...rest,
      attachmentId,
    });

    // Notify students if published
    if (args.status === "published") {
      const students = await ctx.db
        .query("users")
        .withIndex("by_role", (q) => q.eq("role", "student"))
        .filter((q) => q.eq(q.field("classId"), args.classId))
        .collect();

      for (const student of students) {
        await ctx.db.insert("notifications", {
          userId: student._id,
          message: `New assignment posted: ${args.title}`,
          type: "new_assignment",
          isRead: false,
        });
      }
    }

    return assignmentId;
  },
});

export const getAssignment = query({
  args: { assignmentId: v.id("assignments") },
  returns: v.object({
    _id: v.id("assignments"),
    title: v.string(),
    description: v.string(),
    subjectName: v.string(),
    className: v.string(),
    dueDate: v.number(),
    maxScore: v.number(),
    status: v.string(),
    allowFileAttachment: v.boolean(),
    teacherName: v.string(),
    attachmentUrl: v.optional(v.string()),
  }),
  handler: async (ctx, args) => {
    const a = await ctx.db.get(args.assignmentId);
    if (!a) throw new Error("Assignment not found");

    const subject = await ctx.db.get(a.subjectId);
    const cls = await ctx.db.get(a.classId);
    const teacher = await ctx.db.get(a.teacherId);
    const attachmentUrl = a.attachmentId 
      ? await ctx.storage.getUrl(a.attachmentId) 
      : null;

    return {
      _id: a._id,
      title: a.title,
      description: a.description,
      subjectName: subject?.name || "Unknown",
      className: cls?.name || "Unknown",
      dueDate: a.dueDate,
      maxScore: a.maxScore,
      status: a.status,
      allowFileAttachment: a.allowFileAttachment,
      teacherName: teacher?.name || "Unknown",
      attachmentUrl: attachmentUrl || undefined,
    };
  },
});
