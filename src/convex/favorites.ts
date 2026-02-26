import { v } from "convex/values";
import { mutation,query } from "./_generated/server";
import * as Users from "@/convex/model/users";
import * as Favorites from "@/convex/model/favorites";

export const toggleFavorite = mutation({
  args: {
    recipeId: v.id("recipe"),
  },
  handler: async (ctx, args) => {
    const user = await Users.getCurrentUser(ctx);
    if (!user) {
      return null;
    }

    return await Favorites.toggleFavorite(ctx, args.recipeId, user.id);
  },
});

export const isFavorite = query({
  args: {
    recipeId: v.id("recipe"),
  },
  handler: async (ctx, args) => {
    const user = await Users.getCurrentUser(ctx);
    if (!user) {
      return null;
    }

    return await Favorites.isFavorite(ctx, args.recipeId, user.id);
  },

});

export const listFavorites = query({
  handler: async (ctx, args) => {
    const user = await Users.getCurrentUser(ctx);
    if (!user) {
      return null;
    }
    return await Favorites.listFavorites(ctx, user.id);
  },
  
});

