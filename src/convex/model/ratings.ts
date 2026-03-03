import { components } from "../_generated/api";
import { DataModel, Id } from "../_generated/dataModel";
import { MutationCtx, QueryCtx } from "../_generated/server";
import { TableAggregate } from "@convex-dev/aggregate";
import { getCurrentUser } from "./users";

export const aggregateRatingByRecipe = new TableAggregate<{
  Key: [Id<"recipe">, number];
  DataModel: DataModel;
  TableName: "rating";
}>(components.ratingsAggregate, {
  sortKey: (doc) => [doc.recipeId, doc.value],
  sumValue: (doc) => doc.value,
});

export async function rate(
  ctx: MutationCtx,
  recipeId: Id<"recipe">,
  userId: Id<"user">,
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
    const newDoc = await ctx.db.get(existingRating._id);
    await aggregateRatingByRecipe.replace(ctx, existingRating, newDoc!);
    return existingRating._id;
  }

  const ratingId = await ctx.db.insert("rating", {
    value,
    recipeId,
    userId,
  });
  const doc = await ctx.db.get("rating", ratingId);
  await aggregateRatingByRecipe.insert(ctx, doc!);
  return ratingId;
}

export async function recipeAverageRating(
  ctx: QueryCtx,
  recipeId: Id<"recipe">,
) {
  const bounds = { prefix: [recipeId] as [Id<"recipe">] };
  const count = await aggregateRatingByRecipe.count(ctx, { bounds });
  if (!count) {
    return null;
  }
  const sum = await aggregateRatingByRecipe.sum(ctx, { bounds });
  return sum / count;
}

export async function getGivenRating(ctx: QueryCtx, recipeId: Id<"recipe">) {
  const user = await getCurrentUser(ctx);
  if (!user) {
    return null;
  }

  const rating = await ctx.db
    .query("rating")
    .withIndex("by_recipe_user", (q) =>
      q.eq("recipeId", recipeId).eq("userId", user._id),
    )
    .first();

  return rating && rating.value;
}
