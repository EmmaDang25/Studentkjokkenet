import { api } from "@/convex/_generated/api";
import { FunctionReturnType } from "convex/server";
import { Button } from "../ui/button";
import { Trash2Icon } from "lucide-react";

type Comments = NonNullable<
  FunctionReturnType<typeof api.recipes.getRecipe>
>["comments"];

type CommentListProps = {
  comments: Comments;
  userId: string;
  isAdmin: boolean;
  onDelete: (index: number) => void;
};

export function CommentList({ comments, userId, isAdmin, onDelete }: CommentListProps) {
  return (
    <div className="space-y-4">
      {comments.length === 0 && (
        <p className="text-muted-foreground text-sm">
          Ingen kommentarer enda. Bli den første!
        </p>
      )}

      {comments.map((comment, index) => {
        const isOwner = comment.author.id === userId;

        return (
          <div
            key={comment.id}
            className="border-border space-y-2 rounded-xl border p-4"
          >
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-3">
                <span className="font-medium">
                  {comment.author.name || "?"}
                </span>
                <span className="text-muted-foreground">
                  {new Date(comment.createdAt).toLocaleDateString()}
                </span>
              </div>

              {(isOwner || isAdmin) && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => onDelete(index)}
                  className="text-muted-foreground hover:text-destructive"
                >
                  <Trash2Icon className="h-4 w-4" />
                </Button>
              )}
            </div>

            <p className="text-sm whitespace-pre-wrap">{comment.text}</p>
          </div>
        );
      })}
    </div>
  );
}
