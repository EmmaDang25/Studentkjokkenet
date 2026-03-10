import { MutationCtx, QueryCtx } from "../_generated/server";
import { authComponent } from "../auth";

export async function getCurrentUser(ctx: QueryCtx | MutationCtx) {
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

export async function getUserInformation(ctx: QueryCtx) {
  const currentUser = await getCurrentUser(ctx);
  if (!currentUser) {
    return;
  }

  return {
    username: currentUser.name,
    email: currentUser.email,
  };
}

export async function editUserInformation(ctx: MutationCtx, username: string, email: string) {
  const currentUser = await getCurrentUser(ctx);
  if (!currentUser) {
    return null;
  }
  
  await ctx.db.patch(currentUser._id, { 
    name: username,
    email: email,
  });

  return {
    username,
    email,
  };
}
