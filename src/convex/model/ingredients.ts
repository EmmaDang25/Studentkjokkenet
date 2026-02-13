import { Id } from "../_generated/dataModel";
import { MutationCtx, QueryCtx } from "../_generated/server";

export async function createIngredient(
  ctx: MutationCtx,
  name: string,
  amount: number,
  unit: string,
  recipeId: Id<"recipe">,
) {
  const id = await ctx.db.insert("ingredient", {
    name,
    amount,
    unit,
    recipeId,
  });
  return id;
}

export async function listIngredients(ctx: QueryCtx, recipeId: Id<"recipe">) {
  const ingredients = await ctx.db
    .query("ingredient")
    .withIndex("by_recipeId", (q) => q.eq("recipeId", recipeId))
    .collect();

  return ingredients.map((ingredient) => ({
    id: ingredient._id,
    name: ingredient.name,
    amount: ingredient.amount,
    unit: ingredient.unit,
  }));
}
