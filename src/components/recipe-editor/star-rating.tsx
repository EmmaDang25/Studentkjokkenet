import { cn } from "@/lib/utils";
import { StarIcon } from "lucide-react";

type StarRatingProps = {
  value: number;
};

export function StarRating({ value }: StarRatingProps) {
  return (
    <div className="flex items-center gap-1">
      {Array.from({ length: 5 }).map((_, i) => (
        <StarIcon
          key={i}
          className={cn(
            "text-muted-foreground h-4 w-4",
            i + 1 <= value && "fill-amber-400 text-amber-400",
          )}
        />
      ))}
    </div>
  );
}
