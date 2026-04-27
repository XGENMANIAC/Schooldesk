import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const createRevisionMaterial = mutation({
  args: {
    title: v.string(),
    description: v.string(),
    teacherId: v.id("users"),
    subjectId: v.optional(v.id("subjects")),
    classId: v.optional(v.id("classes")),
    attachmentId: v.id("_storage"),
    visibility: v.union(v.literal("class"), v.literal("school")),
  },
  returns: v.id("revisionMaterials"),
  handler: async (ctx, args) => {
    return await ctx.db.insert("revisionMaterials", { ...args });
  },
});

export const getStudentMaterials = query({
  args: { studentId: v.id("users") },
  returns: v.array(v.object({
    _id: v.id("revisionMaterials"),
    _creationTime: v.number(),
    title: v.string(),
    description: v.string(),
    teacherName: v.string(),
    subjectName: v.optional(v.string()),
    attachmentUrl: v.string(),
    visibility: v.string(),
  })),
  handler: async (ctx, args) => {
    const student = await ctx.db.get(args.studentId);
    if (!student) throw new Error("Student not found");

    // Fetch school-wide materials
    const schoolWide = await ctx.db
      .query("revisionMaterials")
      .withIndex("by_visibility", (q) => q.eq("visibility", "school"))
      .collect();

    // Fetch class-specific materials
    let classSpecific: any[] = [];
    if (student.classId) {
      classSpecific = await ctx.db
        .query("revisionMaterials")
        .withIndex("by_class", (q) => q.eq("classId", student.classId))
        .collect();
    }

    const allMaterials = [...schoolWide, ...classSpecific];
    
    // Sort by creation time desc
    allMaterials.sort((a, b) => b._creationTime - a._creationTime);

    return await Promise.all(allMaterials.map(async (m) => {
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
  },
});

export const getTeacherMaterials = query({
  args: { teacherId: v.id("users") },
  returns: v.array(v.object({
    _id: v.id("revisionMaterials"),
    _creationTime: v.number(),
    title: v.string(),
    className: v.string(),
    subjectName: v.string(),
    attachmentUrl: v.string(),
    visibility: v.string(),
  })),
  handler: async (ctx, args) => {
    const materials = await ctx.db
      .query("revisionMaterials")
      .withIndex("by_teacher", (q) => q.eq("teacherId", args.teacherId))
      .order("desc")
      .collect();

    return await Promise.all(materials.map(async (m) => {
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
  },
});
