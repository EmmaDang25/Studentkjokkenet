import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getCurrentUser } from "./model/users";
import { getRecipe } from "./model/recipes";
import { Doc } from "./_generated/dataModel";

export const addRecipe = mutation({
  args: {
    day: v.union(
      v.literal("monday"),
      v.literal("tuesday"),
      v.literal("wednesday"),
      v.literal("thursday"),
      v.literal("friday"),
      v.literal("saturday"),
      v.literal("sunday"),
    ),
    recipeId: v.id("recipe"),
  },
  handler: async (ctx, { day, recipeId }) => {
    const user = await getCurrentUser(ctx);
    if (!user) {
      return;
    }

    if (!user.menu) {
      user.menu = {
        monday: [],
        tuesday: [],
        wednesday: [],
        thursday: [],
        friday: [],
        saturday: [],
        sunday: [],
      };
    }

    user.menu[day].push(recipeId);
    await ctx.db.patch("user", user._id, user);
  },
});

export const deleteRecipe = mutation({
  args: {
    day: v.union(
      v.literal("monday"),
      v.literal("tuesday"),
      v.literal("wednesday"),
      v.literal("thursday"),
      v.literal("friday"),
      v.literal("saturday"),
      v.literal("sunday"),
    ),
    index: v.number(),
  },
  handler: async (ctx, { day, index }) => {
    const user = await getCurrentUser(ctx);
    if (!user) {
      return;
    }

    if (!user.menu) {
      return;
    }

    const recipes = user.menu[day];
    if (index >= recipes.length) {
      return;
    }

    recipes.splice(index, 1);
    await ctx.db.patch("user", user._id, user);
  },
});

export const clear = mutation({
  args: {},
  handler: async (ctx) => {
    const user = await getCurrentUser(ctx);
    if (!user) {
      return;
    }

    user.menu = {
      monday: [],
      tuesday: [],
      wednesday: [],
      thursday: [],
      friday: [],
      saturday: [],
      sunday: [],
    };
    await ctx.db.patch("user", user._id, user);
  },
});
export type MenuRecipes = {
      [Key in keyof NonNullable<Doc<"user">["menu"]>]: (Pick<
        NonNullable<Awaited<ReturnType<typeof getRecipe>>>,
        "title" | "id" | "imageUrl"
      > & {
        ingredients: Pick<Doc<"ingredient">, "name" | "amount" | "unit">[];
      })[];
    };

export const list = query({
  args: {},
  handler: async (ctx) => {
    const user = await getCurrentUser(ctx);
    if (!user) {
      return;
    }
    if (!user.menu) {
      return;
    }
    
    const recipes: MenuRecipes = Object.fromEntries(
      await Promise.all(
        Object.entries(user.menu).map(async ([day, ids]) => [
          day,
          await Promise.all(
            ids
              .map(async (id) => {
                const recipe = await getRecipe(ctx, id, user._id);
                if (!recipe) return;
                return {
                  id: recipe.id,
                  title: recipe.title,
                  imageUrl: recipe.imageUrl,
                  ingredients: recipe.ingredients.map(
                    ({ name, amount, unit }) => ({ name, amount, unit }),
                  ),
                };
              })
              .filter(Boolean),
          ),
        ]),
      ),
    );

    return recipes;
  },
});
