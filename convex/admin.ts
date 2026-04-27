import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

export const listClasses = query({
  args: {},
  returns: v.array(v.object({
    _id: v.id("classes"),
    _creationTime: v.number(),
    name: v.string(),
    level: v.string(),
    stream: v.string(),
  })),
  handler: async (ctx) => {
    return await ctx.db.query("classes").collect();
  },
});

export const listSubjects = query({
  args: {},
  returns: v.array(v.object({
    _id: v.id("subjects"),
    _creationTime: v.number(),
    name: v.string(),
    classId: v.id("classes"),
    teacherId: v.id("users"),
  })),
  handler: async (ctx) => {
    return await ctx.db.query("subjects").collect();
  },
});

export const createUser = mutation({
  args: {
    name: v.string(),
    regNumber: v.string(),
    email: v.string(),
    password: v.string(),
    role: v.union(v.literal("teacher"), v.literal("student")),
    classId: v.optional(v.id("classes")),
  },
  returns: v.id("users"),
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("users")
      .withIndex("by_regNumber", (q) => q.eq("regNumber", args.regNumber))
      .unique();
    if (existing) throw new Error("Registration number already exists");

    return await ctx.db.insert("users", {
      ...args,
      isActive: true,
    });
  },
});

export const createClass = mutation({
  args: { name: v.string(), level: v.string(), stream: v.string() },
  returns: v.id("classes"),
  handler: async (ctx, args) => {
    return await ctx.db.insert("classes", args);
  },
});

export const createSubject = mutation({
  args: { name: v.string(), classId: v.id("classes"), teacherId: v.id("users") },
  returns: v.id("subjects"),
  handler: async (ctx, args) => {
    return await ctx.db.insert("subjects", args);
  },
});
