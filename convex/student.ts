import { query } from "./_generated/server";
import { v } from "convex/values";

export const getDashboardData = query({
  args: { studentId: v.id("users"), classId: v.id("classes") },
  returns: v.object({
    student: v.object({
      name: v.string(),
      regNumber: v.string(),
      className: v.string(),
      classId: v.id("classes"),
    }),
    assignments: v.array(v.object({
      _id: v.id("assignments"),
      title: v.string(),
      subjectName: v.string(),
      dueDate: v.number(),
      status: v.string(),
      submissionStatus: v.union(v.literal("pending"), v.literal("submitted"), v.literal("graded"), v.literal("redo_requested")),
      score: v.optional(v.number()),
    })),
    notifications: v.array(v.object({
      _id: v.id("notifications"),
      message: v.string(),
      type: v.string(),
      isRead: v.boolean(),
      _creationTime: v.number(),
    })),
    revisionMaterials: v.array(v.object({
      _id: v.id("revisionMaterials"),
      _creationTime: v.number(),
      title: v.string(),
      description: v.string(),
      teacherName: v.string(),
      subjectName: v.optional(v.string()),
      attachmentUrl: v.string(),
      visibility: v.string(),
    })),
  }),
  handler: async (ctx, args) => {
    // 1. Get Student Data
    const user = await ctx.db.get(args.studentId);
    if (!user || user.role !== "student" || !user.classId) {
      throw new Error("Student not found or not assigned to a class");
    }
    const cls = await ctx.db.get(user.classId);
    const student = {
      name: user.name,
      regNumber: user.regNumber,
      className: cls?.name || "Unknown Class",
      classId: user.classId,
    };

    // 2. Get Assignments
    const assignmentsDocs = await ctx.db
      .query("assignments")
      .withIndex("by_class_and_status", (q) => 
        q.eq("classId", args.classId).eq("status", "published")
      )
      .collect();

    const assignments = await Promise.all(
      assignmentsDocs.map(async (a) => {
        const subject = await ctx.db.get(a.subjectId);
        const submission = await ctx.db
          .query("submissions")
          .withIndex("by_assignment_and_student", (q) => 
            q.eq("assignmentId", a._id).eq("studentId", args.studentId)
          )
          .unique();

        return {
          _id: a._id,
          title: a.title,
          subjectName: subject?.name || "Unknown Subject",
          dueDate: a.dueDate,
          status: a.status,
          submissionStatus: (submission ? submission.status : "pending") as any,
          score: submission?.score,
        };
      })
    );

    // 3. Get Notifications
    const notifications = await ctx.db
      .query("notifications")
      .withIndex("by_user", (q) => q.eq("userId", args.studentId))
      .order("desc")
      .take(20);

    // 4. Get Revision Materials
    const schoolWide = await ctx.db
      .query("revisionMaterials")
      .withIndex("by_visibility", (q) => q.eq("visibility", "school"))
      .collect();

    const classSpecific = await ctx.db
      .query("revisionMaterials")
      .withIndex("by_class", (q) => q.eq("classId", user.classId!))
      .collect();

    const allMaterials = [...schoolWide, ...classSpecific];
    allMaterials.sort((a, b) => b._creationTime - a._creationTime);

    const revisionMaterials = await Promise.all(allMaterials.map(async (m) => {
      const teacher = await ctx.db.get("users", m.teacherId);
      const subject = m.subjectId ? await ctx.db.get("subjects", m.subjectId) : null;
      const url = await ctx.storage.getUrl(m.attachmentId);
      return {
        _id: m._id,
        _creationTime: m._creationTime,
        title: m.title,
        description: m.description,
        teacherName: teacher?.name || "Unknown Teacher",
        subjectName: subject?.name,
        attachmentUrl: url || "",
        visibility: m.visibility,
      };
    }));

    return {
      student,
      assignments,
      notifications,
      revisionMaterials,
    };
  },
});
