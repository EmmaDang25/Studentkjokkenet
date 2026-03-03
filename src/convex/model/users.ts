import { QueryCtx } from "../_generated/server";
import { authComponent } from "../auth";

export async function getCurrentUser(ctx: QueryCtx) {
  const authUser = await authComponent.safeGetAuthUser(ctx);
  if (!authUser) {
    return;
  }

  const user = await ctx.db
    .query("user")
    .withIndex("by_authId", (q) => q.eq("authId", authUser._id))
    .unique();
  if (!user) {
    return;
  }

  return user;
}
