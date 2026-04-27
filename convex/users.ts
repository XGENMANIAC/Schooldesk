import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

export const listUsers = query({
  args: { role: v.optional(v.union(v.literal("teacher"), v.literal("student"), v.literal("admin"))) },
  returns: v.array(v.object({
    _id: v.id("users"),
    _creationTime: v.number(),
    name: v.string(),
    regNumber: v.string(),
    email: v.string(),
    role: v.union(v.literal("admin"), v.literal("teacher"), v.literal("student")),
    isActive: v.boolean(),
    classId: v.optional(v.id("classes")),
  })),
  handler: async (ctx, args) => {
    let users;
    if (args.role) {
      users = await ctx.db
        .query("users")
        .withIndex("by_role", (q) => q.eq("role", args.role as any))
        .collect();
    } else {
      users = await ctx.db.query("users").collect();
    }

    return users.map(u => ({
      _id: u._id,
      _creationTime: u._creationTime,
      name: u.name,
      regNumber: u.regNumber,
      email: u.email,
      role: u.role,
      isActive: u.isActive,
      classId: u.classId,
    }));
  },
});

export const toggleUserStatus = mutation({
  args: { id: v.id("users"), isActive: v.boolean() },
  returns: v.null(),
  handler: async (ctx, args) => {
    await ctx.db.patch(args.id, { isActive: args.isActive });
    return null;
  },
});

export const resetPassword = mutation({
  args: { id: v.id("users"), newPassword: v.string() },
  returns: v.null(),
  handler: async (ctx, args) => {
    await ctx.db.patch(args.id, { password: args.newPassword });
    return null;
  },
});

export const login = query({
  args: { regNumber: v.string(), password: v.string(), role: v.string() },
  returns: v.union(
    v.object({
      success: v.literal(true),
      user: v.object({
        _id: v.id("users"),
        name: v.string(),
        role: v.string(),
        regNumber: v.string(),
        classId: v.optional(v.id("classes")),
      }),
    }),
    v.object({
      success: v.literal(false),
      message: v.string(),
    })
  ),
  handler: async (ctx, args) => {
    const user = await ctx.db
      .query("users")
      .withIndex("by_regNumber", (q) => q.eq("regNumber", args.regNumber))
      .unique();

    if (!user) {
      return { success: false as const, message: "User not found." };
    }

    if (user.password !== args.password) {
      return { success: false as const, message: "Invalid password." };
    }

    // Role check
    if (user.role !== args.role) {
      // Special case: allow admin to login even if requested role is different?
      // No, let's keep it strict as per requirements.
      if (!(args.role === "admin" && user.role === "admin")) {
        return { success: false as const, message: `Access denied. This is the ${args.role} portal.` };
      }
    }

    if (!user.isActive) {
      return { success: false as const, message: "Your account is deactivated/suspended. Please contact the administrator." };
    }

    return {
      success: true as const,
      user: {
        _id: user._id,
        name: user.name,
        role: user.role,
        regNumber: user.regNumber,
        classId: user.classId,
      },
    };
  },
});
