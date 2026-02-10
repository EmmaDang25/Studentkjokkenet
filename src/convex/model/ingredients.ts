import { Id } from "../_generated/dataModel";
import { MutationCtx } from "../_generated/server";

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
    recipeId
  });
  return id;
}
