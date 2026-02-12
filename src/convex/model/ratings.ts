import { Id } from "../_generated/dataModel";
import { MutationCtx } from "../_generated/server";

export async function rate(
  ctx: MutationCtx,
  recipeId: Id<"recipe">,
  userId: string,
  value: number,
) {
  const existingRating = await ctx.db
    .query("rating")
    .withIndex("by_recipe_user", (q) =>
      q.eq("recipeId", recipeId).eq("userId", userId),
    )
    .first();
  if (existingRating) {
    await ctx.db.patch("rating", existingRating._id, {
      value,
    });
    return existingRating._id;
  }

  return await ctx.db.insert("rating", {
    value,
    recipeId,
    userId,
  });
}
