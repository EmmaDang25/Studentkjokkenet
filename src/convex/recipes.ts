import { v } from "convex/values";
import { mutation } from "./_generated/server";
import * as Recipes from "@/convex/model/recipes";
import * as Ingredients from "@/convex/model/ingredients";
import { getCurrentUser } from "./model/users";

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
