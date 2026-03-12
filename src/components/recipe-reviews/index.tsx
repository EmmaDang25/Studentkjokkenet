"use client";

import { Id } from "@/convex/_generated/dataModel";
import { Card, CardContent } from "../ui/card";
import { RatingSelector } from "./rating-selector";
import { FunctionReturnType } from "convex/server";
import { api } from "@/convex/_generated/api";
import { Separator } from "../ui/separator";
import { CommentForm } from "./comment-form";
import { CommentList } from "./comment-list";
import { startTransition, useOptimistic } from "react";
import { useMutation, useQuery } from "convex/react";
import { toast } from "sonner";

type Comments = NonNullable<
  FunctionReturnType<typeof api.recipes.getRecipe>
>["comments"];

type RecipeReviewsProps = {
  recipeId: Id<"recipe">;
  givenRating: number | null;
  comments: Comments;
};

export function RecipeReviews({
  recipeId,
  givenRating,
  comments,
}: RecipeReviewsProps) {
  const user = useQuery(api.users.getCurrentUser);
  const [optimisticComments, setOptimisticComments] = useOptimistic(comments);

  const createComment = useMutation(api.comments.createComment);
  const deleteComment = useMutation(api.comments.deleteComment);

  if (!user) {
    return;
  }

  const addComment = async (text: string) => {
    const newComment: Comments[number] = {
      id: "temp-id" as Id<"comment">,
      author: { id: user._id, name: user?.name || "?" },
      text,
      createdAt: Date.now(),
    };
    startTransition(async () => {
      setOptimisticComments((prev) => [newComment, ...prev]);
      await createComment({
        recipeId,
        text,
      });
    });
  };

  const removeComment = async (index: number) => {
    startTransition(async () => {
      const toastId = toast.loading("Sletter kommentar...");
      setOptimisticComments((prev) => [
        ...prev.slice(0, index),
        ...prev.slice(index + 1),
      ]);
      await deleteComment({
        id: comments[index].id,
      });
      toast.success("Kommentar slettet", {
        id: toastId,
      });
    });
  };

  return (
    <Card className="mx-auto max-w-4xl rounded-2xl shadow-md">
      <CardContent className="space-y-6 p-6">
        <RatingSelector recipeId={recipeId} givenRating={givenRating} />

        <Separator />

        <CommentForm onAddComment={addComment} />
        <CommentList
          comments={optimisticComments}
          userId={user._id}
          isAdmin={user.isAdmin}
          onDelete={removeComment}
        />
      </CardContent>
    </Card>
  );
}
