import { Id } from "../_generated/dataModel";
import { MutationCtx, QueryCtx } from "../_generated/server";
import { listComments } from "./comments";
import { listFavorites, isFavorite } from "./favorites";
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

type Filters = {
  difficultyLevel: {
    min: number;
    max: number;
  };
  healthiness: {
    min: number;
    max: number;
  };
  price: {
    min: number;
    max: number;
  };
};

export async function listRecipes(
  ctx: QueryCtx,
  filters: Filters,
  onlyFavorites: boolean,
  userId: Id<"user">,
) {
  const recipes = onlyFavorites
    ? await getFilteredFavorites(ctx, filters, userId)
    : await getFilteredRecipes(ctx, filters);

  return await Promise.all(
    recipes.map(async (recipe) => ({
      id: recipe._id,
      title: recipe.title,
      healthiness: recipe.healthiness,
      difficultyLevel: recipe.difficultyLevel,
      price: recipe.price,
      timeMinutes: recipe.timeMinutes,
      author: (await ctx.db.get("user", recipe.authorId))?.name,
      isFavorite: await isFavorite(ctx, recipe._id, userId),
      imageUrl:
        (recipe.imageId && (await ctx.storage.getUrl(recipe.imageId))) || null,
      averageRating: await recipeAverageRating(ctx, recipe._id),
    })),
  );
}

async function getFilteredFavorites(
  ctx: QueryCtx,
  { difficultyLevel, healthiness, price }: Filters,
  userId: Id<"user">,
) {
  const favorites = await listFavorites(ctx, userId);
  const recipes = await Promise.all(
    favorites.map(
      async ({ recipeId }) => (await ctx.db.get("recipe", recipeId))!,
    ),
  );
  return recipes.filter((recipe) => {
    if (
      recipe.difficultyLevel < difficultyLevel.min ||
      recipe.difficultyLevel > difficultyLevel.max
    ) {
      return false;
    }
    if (
      recipe.healthiness < healthiness.min ||
      recipe.healthiness > healthiness.max
    ) {
      return false;
    }
    if (recipe.price < price.min || recipe.price > price.max) {
      return false;
    }
    return true;
  });
}

async function getFilteredRecipes(
  ctx: QueryCtx,
  { difficultyLevel, healthiness, price }: Filters,
) {
  return await ctx.db
    .query("recipe")
    .withIndex("by_price", (q) =>
      q.gte("price", price.min).lte("price", price.max),
    )
    .filter((q) => q.gte(q.field("healthiness"), healthiness.min))
    .filter((q) => q.lte(q.field("healthiness"), healthiness.max))
    .filter((q) => q.gte(q.field("difficultyLevel"), difficultyLevel.min))
    .filter((q) => q.lte(q.field("difficultyLevel"), difficultyLevel.max))
    .collect();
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


export async function listRecipesByAuthor(ctx: QueryCtx, userId: Id<"user">) {
  const recipes = await ctx.db
    .query("recipe")
    .withIndex("by_authorId", (q) => q.eq("authorId", userId))
    .collect(); 

  return await Promise.all(
    recipes.map(async (recipe) => ( {
      id: recipe._id,
      title: recipe.title,
      healthiness: recipe.healthiness,
      difficultyLevel: recipe.difficultyLevel,
      price: recipe.price,
      timeMinutes: recipe.timeMinutes,
      author: (await ctx.db.get("user", recipe.authorId))?.name,
      isFavorite: await isFavorite(ctx, recipe._id, userId),
      imageUrl:
        (recipe.imageId && (await ctx.storage.getUrl(recipe.imageId))) || null,
      averageRating: await recipeAverageRating(ctx, recipe._id),
    })),
  );
}


    