import { Id } from "../_generated/dataModel";
import { MutationCtx, QueryCtx } from "../_generated/server";
import { authComponent } from "../betterAuth/auth";

export async function createComment(
  ctx: MutationCtx,
  recipeId: Id<"recipe">,
  authorId: string,
  text: string,
) {
  return await ctx.db.insert("comment", {
    recipeId,
    authorId,
    text,
  });
}

export async function listComments(ctx: QueryCtx, recipeId: Id<"recipe">) {
  const comments = await ctx.db
    .query("comment")
    .withIndex("by_recipe", (q) => q.eq("recipeId", recipeId))
    .order("desc")
    .collect();

  return Promise.all(
    comments.map(async (comment) => ({
      id: comment._id,
      text: comment.text,
      author: {
        id: comment.authorId,
        name: (await authComponent.getAnyUserById(ctx, comment.authorId))?.name,
      },
      createdAt: comment._creationTime,
    })),
  );
}

export async function deleteComment(
  ctx: MutationCtx,
  id: Id<"comment">,
  userId: string,
) {
  const comment = await ctx.db.get("comment", id);
  if (!comment) {
    return;
  }

  if (comment.authorId !== userId) {
    return;
  }

  await ctx.db.delete("comment", id);
}
