import { v } from "convex/values";
import { mutation } from "./_generated/server";
import { getCurrentUser } from "./model/users";
import * as Comments from "@/convex/model/comments";

export const createComment = mutation({
  args: {
    recipeId: v.id("recipe"),
    text: v.string(),
  },
  handler: async (ctx, { recipeId, text }) => {
    const user = await getCurrentUser(ctx);
    if (!user) {
      return;
    }

    return await Comments.createComment(ctx, recipeId, user._id, text);
  },
});

export const deleteComment = mutation({
  args: {
    id: v.id("comment"),
  },
  handler: async (ctx, { id }) => {
    const user = await getCurrentUser(ctx);
    if (!user) {
      return;
    }

    await Comments.deleteComment(ctx, id, user._id);
  },
});
