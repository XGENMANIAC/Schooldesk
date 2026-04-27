import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

export const getDashboardData = query({
  args: { teacherId: v.id("users") },
  returns: v.object({
    teacher: v.object({
      name: v.string(),
      regNumber: v.string(),
      subjects: v.array(v.object({
        _id: v.id("subjects"),
        name: v.string(),
        className: v.string(),
        classId: v.id("classes"),
      })),
      allClasses: v.array(v.object({
        _id: v.id("classes"),
        name: v.string(),
      })),
    }),
    assignments: v.array(v.object({
      _id: v.id("assignments"),
      title: v.string(),
      subjectName: v.string(),
      className: v.string(),
      dueDate: v.number(),
      status: v.string(),
      submissionCount: v.number(),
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
      className: v.string(),
      subjectName: v.string(),
      attachmentUrl: v.string(),
      visibility: v.string(),
    })),
  }),
  handler: async (ctx, args) => {
    // 1. Teacher Data
    const user = await ctx.db.get(args.teacherId);
    if (!user || user.role !== "teacher") {
      throw new Error("Teacher not found");
    }

    const subjects = await ctx.db
      .query("subjects")
      .withIndex("by_teacher", (q) => q.eq("teacherId", args.teacherId))
      .collect();

    const subjectsWithClass = await Promise.all(
      subjects.map(async (s) => {
        const cls = await ctx.db.get(s.classId);
        return {
          _id: s._id,
          name: s.name,
          className: cls?.name || "Unknown Class",
          classId: s.classId,
        };
      })
    );

    const allClasses = await ctx.db.query("classes").collect();
    const teacher = {
      name: user.name,
      regNumber: user.regNumber,
      subjects: subjectsWithClass,
      allClasses: allClasses.map(c => ({ _id: c._id, name: c.name })),
    };

    // 2. Assignments
    const assignmentsDocs = await ctx.db
      .query("assignments")
      .withIndex("by_teacher", (q) => q.eq("teacherId", args.teacherId))
      .order("desc")
      .collect();

    const assignments = await Promise.all(
      assignmentsDocs.map(async (a) => {
        const subject = await ctx.db.get(a.subjectId);
        const cls = await ctx.db.get(a.classId);
        const submissions = await ctx.db
          .query("submissions")
          .withIndex("by_assignment", (q) => q.eq("assignmentId", a._id))
          .collect();

        return {
          _id: a._id,
          title: a.title,
          subjectName: subject?.name || "Unknown Subject",
          className: cls?.name || "Unknown Class",
          dueDate: a.dueDate,
          status: a.status,
          submissionCount: submissions.length,
        };
      })
    );

    // 3. Notifications
    const notifications = await ctx.db
      .query("notifications")
      .withIndex("by_user", (q) => q.eq("userId", args.teacherId))
      .order("desc")
      .take(20);

    // 4. Revision Materials
    const materials = await ctx.db
      .query("revisionMaterials")
      .withIndex("by_teacher", (q) => q.eq("teacherId", args.teacherId))
      .order("desc")
      .collect();

    const revisionMaterials = await Promise.all(materials.map(async (m) => {
      const cls = m.classId ? await ctx.db.get("classes", m.classId) : null;
      const subj = m.subjectId ? await ctx.db.get("subjects", m.subjectId) : null;
      const url = await ctx.storage.getUrl(m.attachmentId);
      return {
        _id: m._id,
        _creationTime: m._creationTime,
        title: m.title,
        className: cls?.name || "School-wide",
        subjectName: subj?.name || "General",
        attachmentUrl: url || "",
        visibility: m.visibility,
      };
    }));

    return {
      teacher,
      assignments,
      notifications,
      revisionMaterials,
    };
  },
});

export const createClass = mutation({
  args: { name: v.string(), level: v.string(), stream: v.string() },
  returns: v.id("classes"),
  handler: async (ctx, args) => {
    return await ctx.db.insert("classes", { ...args });
  },
});

export const createSubject = mutation({
  args: { name: v.string(), classId: v.id("classes"), teacherId: v.id("users") },
  returns: v.id("subjects"),
  handler: async (ctx, args) => {
    return await ctx.db.insert("subjects", { ...args });
  },
});

export const getAssignmentTracking = query({
  args: { assignmentId: v.id("assignments") },
  returns: v.array(v.object({
    studentId: v.id("users"),
    studentName: v.string(),
    regNumber: v.string(),
    status: v.union(v.literal("not_accessed"), v.literal("viewed"), v.literal("submitted"), v.literal("graded"), v.literal("redo_requested")),
    submissionId: v.optional(v.id("submissions")),
    score: v.optional(v.number()),
    gradeCategory: v.optional(v.string()),
    redoCount: v.number(),
    lastActivity: v.optional(v.number()),
  })),
  handler: async (ctx, args) => {
    const assignment = await ctx.db.get(args.assignmentId);
    if (!assignment) throw new Error("Assignment not found");

    const students = await ctx.db
      .query("users")
      .withIndex("by_role", (q) => q.eq("role", "student"))
      .filter((q) => q.eq(q.field("classId"), assignment.classId))
      .collect();

    return await Promise.all(
      students.map(async (student) => {
        const submission = await ctx.db
          .query("submissions")
          .withIndex("by_assignment_and_student", (q) => 
            q.eq("assignmentId", args.assignmentId).eq("studentId", student._id)
          )
          .unique();

        return {
          studentId: student._id,
          studentName: student.name,
          regNumber: student.regNumber,
          status: (submission ? submission.status : "not_accessed") as any,
          submissionId: submission?._id,
          score: submission?.score,
          gradeCategory: submission?.gradeCategory,
          redoCount: submission?.redoCount || 0,
          lastActivity: submission?.submittedAt || submission?.viewedAt,
        };
      })
    );
  },
});
