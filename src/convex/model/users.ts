import { QueryCtx } from "../_generated/server";

export async function getCurrentUser(ctx: QueryCtx) {
  const identity = await ctx.auth.getUserIdentity();
  return (
    identity && {
      id: identity.subject,
      email: identity.email,
      name: identity.name,
    }
  );
}

