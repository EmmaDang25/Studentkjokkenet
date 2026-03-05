import { Id } from "../_generated/dataModel";
import { MutationCtx, QueryCtx } from "../_generated/server";
import { authComponent } from "../auth";
import { listComments } from "./comments";
import { isFavorite, isFavorite } from "./favorites";
import { listIngredients } from "./ingredients";
import { getGivenRating, recipeAverageRating } from "./ratings";

export async function createRecipe(
  ctx: MutationCtx,
  title: string,
  healthiness: number,
  difficultyLevel: number,
  timeMinutes: number,
  price: number,
  preparation: string,
  authorId: Id<"user">,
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
export async function listRecipes(ctx: QueryCtx, userId: Id<"user">) {
  const recipes = await ctx.db.query("recipe").order("desc").collect();
  return await Promise.all(
    recipes.map(async (recipe) => ({
      id: recipe._id,
      title: recipe.title,
      healthiness: recipe.healthiness,
      difficultyLevel: recipe.difficultyLevel,
      timeMinutes: recipe.timeMinutes,
      author: (await authComponent.getAnyUserById(ctx, recipe.authorId))?.name,
      isFavorite: await isFavorite(ctx, recipe._id, userId),
      imageUrl:
        (recipe.imageId && (await ctx.storage.getUrl(recipe.imageId))) || null,
      averageRating: await recipeAverageRating(ctx, recipe._id),
    })),
  );
}

export async function getRecipe(
  ctx: QueryCtx,
  id: Id<"recipe">,
  userId: Id<"user">,
) {
  const recipe = await ctx.db.get("recipe", id);

  if (!recipe) {
    return null;
  }

  const imageUrl =
    (recipe.imageId && (await ctx.storage.getUrl(recipe.imageId))) || null;
  const author = (await ctx.db.get("user", recipe.authorId))!;
  const givenRating = await getGivenRating(ctx, recipe._id);
  const averageRating = await recipeAverageRating(ctx, recipe._id);
  const ingredients = await listIngredients(ctx, recipe._id);
  const comments = await listComments(ctx, recipe._id);
  const favorite = await isFavorite(ctx, recipe._id, userId);

  return {
    id: recipe._id,
    title: recipe.title,
    imageUrl,
    healthiness: recipe.healthiness,
    difficultyLevel: recipe.difficultyLevel,
    timeMinutes: recipe.timeMinutes,
    author: {
      id: author._id,
      name: author.name,
    },
    givenRating,
    averageRating,
    preparation: recipe.preparation,
    price: recipe.price,
    isFavorite: favorite,
    ingredients,
    comments,
  };
}

export async function deleteImageIfExists(
  ctx: MutationCtx,
  recipeId: Id<"recipe">,
) {
  const recipe = await ctx.db.get("recipe", recipeId);
  if (!recipe || !recipe.imageId) {
    return;
  }

  await ctx.storage.delete(recipe.imageId);
}
