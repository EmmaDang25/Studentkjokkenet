"use client";

import { Id } from "@/convex/_generated/dataModel";
import { startTransition, useOptimistic, useState } from "react";
import { StarIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { toast } from "sonner";

type RatingSelectorProps = {
  recipeId: Id<"recipe">;
  givenRating: number | null;
};

export function RatingSelector({ recipeId, givenRating }: RatingSelectorProps) {
  const [hovered, setHovered] = useState<number | null>(null);
  const [optimisticRating, setOptimisticRating] = useOptimistic(givenRating);

  const rate = useMutation(api.ratings.rate);

  const onClick = async (value: number) => {
    if (value === givenRating) {
      return;
    }

    startTransition(async () => {
      setOptimisticRating(value);
      const toastId = toast.loading("Lagrer vurdering...");
      await rate({
        recipeId,
        value,
      });
      toast.success("Vurdering lagret", {
        id: toastId,
      });
    });
  };

  return (
    <div className="space-y-2">
      <h3 className="text-lg font-semibold">Vurder Oppskriften</h3>

      <div className="flex gap-2">
        {[1, 2, 3, 4, 5].map((value) => {
          const active = hovered ?? optimisticRating;

          return (
            <button
              key={value}
              type="button"
              onMouseEnter={() => setHovered(value)}
              onMouseLeave={() => setHovered(null)}
              onClick={() => onClick(value)}
              className="transition-transform hover:scale-110"
              data-test="rate"
            >
              <StarIcon
                className={cn(
                  "h-6 w-6",
                  active && value <= active
                    ? "fill-yellow-400 text-yellow-400"
                    : "text-muted-foreground",
                )}
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}
