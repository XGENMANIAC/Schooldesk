import { mutation } from "./_generated/server";
import { v } from "convex/values";

export const seed = mutation({
  args: {},
  returns: v.null(),
  handler: async (ctx) => {
    // 1. Create Admin
    await ctx.db.insert("users", {
      name: "School Administrator",
      regNumber: "admin",
      email: "admin@schooldesk.ac.ke",
      password: "Admin@2025!", // In real app, hash this
      role: "admin",
      isActive: true,
    });

    // 2. Create Classes
    const class1A = await ctx.db.insert("classes", { name: "Form 1A", level: "1", stream: "A" });
    const class1B = await ctx.db.insert("classes", { name: "Form 1B", level: "1", stream: "B" });
    const class2A = await ctx.db.insert("classes", { name: "Form 2A", level: "2", stream: "A" });
    const class2B = await ctx.db.insert("classes", { name: "Form 2B", level: "2", stream: "B" });
    const class3A = await ctx.db.insert("classes", { name: "Form 3A", level: "3", stream: "A" });
    const class3B = await ctx.db.insert("classes", { name: "Form 3B", level: "3", stream: "B" });
    const class4A = await ctx.db.insert("classes", { name: "Form 4A", level: "4", stream: "A" });
    const class4B = await ctx.db.insert("classes", { name: "Form 4B", level: "4", stream: "B" });

    // 3. Create Teachers
    const teachers = [
      { name: "Amara Njoroge", reg: "TCH-2024-001", pass: "Maths@001", email: "a.njoroge@school..." },
      { name: "Brian Kamau", reg: "TCH-2024-002", pass: "English@002", email: "b.kamau@school..." },
      { name: "Catherine Waweru", reg: "TCH-2024-003", pass: "Biology@003", email: "c.waweru@school..." },
      { name: "David Mwangi", reg: "TCH-2024-004", pass: "History@004", email: "d.mwangi@school..." },
      { name: "Esther Otieno", reg: "TCH-2024-005", pass: "Chem@005!", email: "e.otieno@school..." },
    ];

    const teacherIds: Record<string, any> = {};
    for (const t of teachers) {
      teacherIds[t.reg] = await ctx.db.insert("users", {
        name: t.name,
        regNumber: t.reg,
        email: t.email,
        password: t.pass,
        role: "teacher",
        isActive: true,
      });
    }

    // 4. Create Subjects & Map to Teachers
    // Amara Njoroge (Maths) -> 3A, 4B
    await ctx.db.insert("subjects", { name: "Algebra", classId: class3A, teacherId: teacherIds["TCH-2024-001"] });
    await ctx.db.insert("subjects", { name: "Calculus", classId: class4B, teacherId: teacherIds["TCH-2024-001"] });

    // Brian Kamau (English) -> 2A, 2B
    await ctx.db.insert("subjects", { name: "Composition", classId: class2A, teacherId: teacherIds["TCH-2024-002"] });
    await ctx.db.insert("subjects", { name: "Grammar", classId: class2B, teacherId: teacherIds["TCH-2024-002"] });

    // Catherine Waweru (Biology) -> 1A, 3B
    await ctx.db.insert("subjects", { name: "Cell Biology", classId: class1A, teacherId: teacherIds["TCH-2024-003"] });
    await ctx.db.insert("subjects", { name: "Genetics", classId: class3B, teacherId: teacherIds["TCH-2024-003"] });

    // David Mwangi (History & Geo) -> 1B, 2A
    await ctx.db.insert("subjects", { name: "World History", classId: class1B, teacherId: teacherIds["TCH-2024-004"] });
    await ctx.db.insert("subjects", { name: "Physical Geo", classId: class2A, teacherId: teacherIds["TCH-2024-004"] });

    // Esther Otieno (Chemistry) -> 4A, 3A
    await ctx.db.insert("subjects", { name: "Organic Chem", classId: class4A, teacherId: teacherIds["TCH-2024-005"] });
    await ctx.db.insert("subjects", { name: "Titration", classId: class3A, teacherId: teacherIds["TCH-2024-005"] });

    // 5. Create Students
    const studentData = [
      { name: "Faith Kariuki", reg: "STU-2024-3A-001", pass: "Student@001", classId: class3A, active: true },
      { name: "James Odhiambo", reg: "STU-2024-3A-002", pass: "Student@002", classId: class3A, active: true },
      { name: "Lydia Njenga", reg: "STU-2024-2A-001", pass: "Student@003", classId: class2A, active: true },
      { name: "Kevin Mutua", reg: "STU-2024-2A-002", pass: "Student@004", classId: class2A, active: true },
      { name: "Patricia Wanjiku", reg: "STU-2024-1A-001", pass: "Student@005", classId: class1A, active: true },
      { name: "Michael Kipchoge", reg: "STU-2024-4A-001", pass: "Student@006", classId: class4A, active: true },
      { name: "Grace Owino", reg: "STU-2024-4B-001", pass: "Student@007", classId: class4B, active: true },
      { name: "Tom Mburu", reg: "STU-2024-3B-001", pass: "Student@008", classId: class3B, active: true },
      { name: "Ruth Ndegwa", reg: "STU-2024-1B-001", pass: "Student@009", classId: class1B, active: true },
      { name: "Samuel Ochieng", reg: "STU-2024-2B-001", pass: "Student@010", classId: class2B, active: false },
    ];

    for (const s of studentData) {
      await ctx.db.insert("users", {
        name: s.name,
        regNumber: s.reg,
        email: `${s.reg.toLowerCase()}@school.ac.ke`,
        password: s.pass,
        role: "student",
        classId: s.classId,
        isActive: s.active,
      });
    }

    return null;
  },
});
