import { v } from "convex/values";
import { mutation } from "./_generated/server";
import * as Users from "@/convex/model/users";
import * as Ratings from "@/convex/model/ratings";

export const rate = mutation({
  args: {
    value: v.number(),
    recipeId: v.id("recipe"),
  },
  handler: async (ctx, args) => {
    const user = await Users.getCurrentUser(ctx);
    if (!user) {
      return null;
    }

    return await Ratings.rate(ctx, args.recipeId, user._id, args.value);
  },
});
