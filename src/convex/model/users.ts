import { Princess_Sofia } from "next/font/google";
import { MutationCtx } from "../_generated/server";
import { Id } from "../_generated/dataModel";

export async function login(ctx: MutationCtx, username: string) {
  const existingUser = await ctx.db
    .query("users")
    .withIndex("by_name", (q) => q.eq("name", username))
    .first();

  if (existingUser) {
    return existingUser._id;
  }

  const userId = await ctx.db.insert("users", {
    name: username,
  });
  return userId;
}

