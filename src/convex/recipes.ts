import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import * as Recipes from "@/convex/model/recipes";
import * as Ingredients from "@/convex/model/ingredients";
import { getCurrentUser } from "./model/users";
import { patchDoc } from "./model/patchHelpers";

export const createRecipe = mutation({
  args: {
    title: v.string(),
    healthiness: v.number(),
    difficultyLevel: v.number(),
    timeMinutes: v.number(),
    price: v.number(),
    preparation: v.string(),
    ingredients: v.array(
      v.object({ name: v.string(), amount: v.number(), unit: v.string() }),
    ),
    imageId: v.optional(v.id("_storage")),
  },
  handler: async (ctx, args) => {
    const authenticatedAuthorId = await getCurrentUser(ctx);
    if (!authenticatedAuthorId) {
      return null;
    }
    const recipeId = await Recipes.createRecipe(
      ctx,
      args.title,
      args.healthiness,
      args.difficultyLevel,
      args.timeMinutes,
      args.price,
      args.preparation,
      authenticatedAuthorId?.id,
      args.imageId,
    );

    args.ingredients.forEach((ingredient) => {
      Ingredients.createIngredient(
        ctx,
        ingredient.name,
        ingredient.amount,
        ingredient.unit,
        recipeId,
      );
    });
    return recipeId;
  },
});

export const generateUploadUrl = mutation({
  args: {},
  handler: async (ctx) => {
    const authenticatedAuthorId = await getCurrentUser(ctx);
    if (!authenticatedAuthorId) {
      return null;
    }
    return await ctx.storage.generateUploadUrl();
  },
});

export const listRecipes = query({
  args: {},
  handler: async (ctx) => {
    return await Recipes.listRecipes(ctx);
  },
});

export const getRecipe = query({
  args: {
    recipeId: v.id("recipe"),
  },
  handler: (ctx, args) => {
    return Recipes.getRecipe(ctx, args.recipeId);
  },
});

export const updateRecipe = mutation({
  args: {
    id: v.id("recipe"),
    removeImage: v.boolean(),
    patch: v.object({
      title: v.optional(v.string()),
      imageId: v.optional(v.id("_storage")),
      healthiness: v.optional(v.number()),
      difficultyLevel: v.optional(v.number()),
      timeMinutes: v.optional(v.number()),
      price: v.optional(v.number()),
    }),
  },
  handler: async (ctx, { id, removeImage, patch }) => {
    if (patch.imageId || removeImage) {
      await Recipes.deleteImageIfExists(ctx, id);
    }

    return patchDoc(ctx, "recipe", id, patch);
  },
});
