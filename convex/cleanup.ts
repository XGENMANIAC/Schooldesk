import { mutation } from "./_generated/server";
import { v } from "convex/values";

export const clearAll = mutation({
  args: {},
  returns: v.null(),
  handler: async (ctx) => {
    const users = await ctx.db.query("users").collect();
    for (const u of users) await ctx.db.delete(u._id);
    const classes = await ctx.db.query("classes").collect();
    for (const c of classes) await ctx.db.delete(c._id);
    const subjects = await ctx.db.query("subjects").collect();
    for (const s of subjects) await ctx.db.delete(s._id);
    return null;
  },
});
