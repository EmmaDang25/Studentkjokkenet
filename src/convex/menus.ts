import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getCurrentUser } from "./model/users";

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

export const list = query({
  args: {},
  handler: async (ctx) => {},
});
