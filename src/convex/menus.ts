import { v } from "convex/values";
import { mutation } from "./_generated/server";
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
