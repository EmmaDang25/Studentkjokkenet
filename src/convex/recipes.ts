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
      authenticatedAuthorId?._id,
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
  args: {
    filters: v.object({
      difficultyLevel: v.object({
        min: v.number(),
        max: v.number(),
      }),
      healthiness: v.object({
        min: v.number(),
        max: v.number(),
      }),
      price: v.object({
        min: v.number(),
        max: v.number(),
      }),
    }),
    onlyFavorites: v.boolean(),
    searchQuery: v.string(),
  },
  handler: async (ctx, { filters, onlyFavorites, searchQuery }) => {
    const user = await getCurrentUser(ctx);
    if (!user) {
      return;
    }

    return await Recipes.listRecipes(
      ctx,
      filters,
      onlyFavorites,
      searchQuery,
      user._id,
    );
  },
});

export const getRecipe = query({
  args: {
    recipeId: v.id("recipe"),
  },
  handler: async (ctx, args) => {
    const user = await getCurrentUser(ctx);
    if (!user) {
      return;
    }

    return Recipes.getRecipe(ctx, args.recipeId, user._id);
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
      preparation: v.optional(v.string()),
    }),
    updatedIngredients: v.array(
      v.object({
        id: v.optional(v.id("ingredient")),
        name: v.string(),
        amount: v.number(),
        unit: v.string(),
      }),
    ),
  },
  handler: async (ctx, { id, removeImage, patch, updatedIngredients }) => {
    if (patch.imageId || removeImage) {
      await Recipes.deleteImageIfExists(ctx, id);
    }

    await patchDoc(ctx, "recipe", id, patch);

    Promise.all(
      updatedIngredients.map(async (ingredient) => {
        if (ingredient.id) {
          await patchDoc(ctx, "ingredient", ingredient.id, {
            name: ingredient.name,
            amount: ingredient.amount,
            unit: ingredient.unit,
          });
        } else {
          await Ingredients.createIngredient(
            ctx,
            ingredient.name,
            ingredient.amount,
            ingredient.unit,
            id,
          );
        }
      }),
    );
  },
});

export const listMyRecipes = query ({
  args: {},
  handler: async (ctx) => {
    const user = await getCurrentUser(ctx);

    if(!user) {
      return []; 
    }

    return Recipes.listRecipesByAuthor(ctx, user._id); 
  }


})
export const deleteRecipe = mutation({
  args: {
    recipeId: v.id("recipe"),
  },
  handler: async (ctx, args) => {
  
    await Recipes.deleteImageIfExists(ctx, args.recipeId);

    const ingredients = await ctx.db
      .query("ingredient")
      .withIndex("by_recipeId", (q) => q.eq("recipeId", args.recipeId))
      .collect();

    await Promise.all(ingredients.map((i) => ctx.db.delete(i._id)));

    await ctx.db.delete(args.recipeId);
  },
});
