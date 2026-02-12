import { Id } from "../_generated/dataModel";
import { MutationCtx, QueryCtx } from "../_generated/server";
import { authComponent } from "../betterAuth/auth";

export async function createRecipe(
  ctx: MutationCtx,
  title: string,
  healthiness: number,
  difficultyLevel: number,
  timeMinutes: number,
  price: number,
  preparation: string,
  authorId: string,
  imageId?: Id<"_storage">,
) {
  const recipeId = await ctx.db.insert("recipe", {
    title,
    healthiness,
    difficultyLevel,
    timeMinutes,
    price,
    preparation,
    authorId,
    imageId,
  });
  return recipeId;
}
export async function listRecipes(ctx: QueryCtx) {
  const recipes = await ctx.db.query("recipe").order("desc").collect();
  return await Promise.all(
    recipes.map(async (recipe) => ({
      title: recipe.title,
      healthiness: recipe.healthiness,
      difficultyLevel: recipe.difficultyLevel,
      timeMinutes: recipe.timeMinutes,
      author: (await authComponent.getAnyUserById(ctx, recipe.authorId))?.name,
      imageUrl:
        (recipe.imageId && (await ctx.storage.getUrl(recipe.imageId))) || null,
    })),
  );
}
