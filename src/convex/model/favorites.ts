import { Id } from "../_generated/dataModel";
import { MutationCtx, QueryCtx } from "../_generated/server";

export async function toggleFavorite(
  ctx: MutationCtx,
  recipeId: Id<"recipe">,
  userId: Id<"user">,
) {
  const existingFavorite = await ctx.db
    .query("favorites")
    .withIndex("by_recipe_user", (q) =>
      q.eq("recipeId", recipeId).eq("userId", userId),
    )
    .first();
  if (existingFavorite) {
    await ctx.db.delete("favorites", existingFavorite._id);
  } else {
    await ctx.db.insert("favorites", {
      recipeId,
      userId,
    });
  }
}

export async function isFavorite(
  ctx: QueryCtx,
  recipeId: Id<"recipe">,
  userId: Id<"user">,
) {
  const result = await ctx.db
    .query("favorites")
    .withIndex("by_recipe_user", (q) =>
      q.eq("recipeId", recipeId).eq("userId", userId),
    )
    .first();
  if (result) {
    return true;
  } else {
    return false;
  }
}

export async function listFavorites(ctx: QueryCtx, userId: Id<"user">) {
  const favorites = await ctx.db
    .query("favorites")
    .withIndex("by_userId", (q) => q.eq("userId", userId))
    .collect();

  return favorites.map((f) => ({
    userId: f.userId,
    recipeId: f.recipeId,
  }));
}
