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
  searchQuery: string,
  userId: Id<"user">,
) {
  const base = ctx.db.query("recipe");

  // use search index if a query is present, otherwise get all rows
  // future optimization: add pagination
  const indexed =
    searchQuery === ""
      ? base.order("desc")
      : base.withSearchIndex("title", (q) => q.search("title", searchQuery));
  const recipes = await indexed.collect();

  // always filter on "price", "healthiness", and "difficultyLevel"
  const filtered = recipes.filter(({ price, healthiness, difficultyLevel }) => {
    if (price < filters.price.min || price > filters.price.max) {
      return false;
    }

    if (
      healthiness < filters.healthiness.min ||
      healthiness > filters.healthiness.max
    ) {
      return false;
    }

    if (
      difficultyLevel < filters.difficultyLevel.min ||
      difficultyLevel > filters.difficultyLevel.max
    ) {
      return false;
    }

    return true;
  });

  // get extra desired data
  let mapped = await Promise.all(
    filtered.map(
      async ({
        _id,
        title,
        healthiness,
        difficultyLevel,
        price,
        timeMinutes,
        authorId,
        imageId,
      }) => ({
        id: _id,
        title,
        healthiness,
        difficultyLevel,
        price,
        timeMinutes,
        author: (await ctx.db.get("user", authorId))?.name,
        isFavorite: await isFavorite(ctx, _id, userId),
        imageUrl: (imageId && (await ctx.storage.getUrl(imageId))) || null,
        averageRating: await recipeAverageRating(ctx, _id),
      }),
    ),
  );

  if (onlyFavorites) {
    mapped = mapped.filter(({ isFavorite }) => isFavorite);
  }

  return mapped;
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


    