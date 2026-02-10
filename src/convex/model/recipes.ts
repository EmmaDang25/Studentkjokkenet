import { MutationCtx } from "../_generated/server";

export async function createRecipe(
  ctx: MutationCtx,
  title: string,
  healthiness: number,
  difficultyLevel: number,
  timeMinutes: number,
  price: number,
  preparation: string,
  authorId: string,
) {
  const recipeId = await ctx.db.insert("recipe", {
    title: title,
    healthiness: healthiness,
    difficultyLevel: difficultyLevel,
    timeMinutes: timeMinutes,
    price: price,
    preparation: preparation,
    authorId: authorId,
  });
  return recipeId;
}
