"use client";

import Link from "next/link";
import Image from "next/image";
import { FunctionReturnType } from "convex/server";
import { startTransition, useOptimistic, useState } from "react";
import { useMutation } from "convex/react";
import { CoffeeIcon } from "lucide-react";
import { api } from "@/convex/_generated/api";
import { FavoriteButton } from "@/components/favorite-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { DialogDemo } from "@/app/(app)/oppskrifter/dialog";
import { cn } from "@/lib/utils";

type RecipeCardProps = NonNullable<
  FunctionReturnType<typeof api.recipes.listRecipes>
>[number] & {
  className: string;
};

export function RecipeCard({
  id,
  title,
  difficultyLevel,
  healthiness,
  timeMinutes,
  author,
  imageUrl,
  price,
  isFavorite,
  className,
}: RecipeCardProps) {
  const toggleFavorite = useMutation(api.favorites.toggleFavorite);
  const [optimisticFavorite, setOptimisticFavorite] = useOptimistic(isFavorite);
  const [open, setOpen] = useState(false);

  const onFavorite = async (newState: boolean) => {
    startTransition(async () => {
      setOptimisticFavorite(newState);
      await toggleFavorite({
        recipeId: id,
      });
    });
  };

  return (
    <Card key={id} className={cn("relative w-full pt-0", className)}>
      <div className="relative aspect-video">
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt="Oppskrift bilde"
            fill
            className="object-cover"
            priority
          />
        ) : (
          <div className="from-foreground flex h-full w-full items-center justify-center bg-linear-to-tr via-emerald-300 to-emerald-200">
            <div className="flex flex-col items-center justify-center gap-2 text-white opacity-80">
              <CoffeeIcon className="h-12 w-12" />
            </div>
          </div>
        )}
      </div>

      <CardHeader>
        <CardAction>
          <Badge variant="secondary"> </Badge>
        </CardAction>
        <CardTitle>{title}</CardTitle>
        <div className="absolute right-2 z-30 flex">
          <FavoriteButton
            pressed={optimisticFavorite}
            onPressedChange={onFavorite}
          />
        </div>
        <CardDescription>
          <ul>
            <li>Sunnhet: {healthiness}/5</li>
            <li>Vanskelighetsgrad: {difficultyLevel}/5</li>
            <li>Ridsbruk: {timeMinutes} min</li>
            <li>Pris: {price} kr</li>
            <li>Laget av: {author}</li>
          </ul>
        </CardDescription>
        <Button asChild>
          <Link href={`/oppskrifter/${id}`} data-test="detail-link">
            Trykk for å se mer
          </Link>
        </Button>
        <Button onClick={() => setOpen(true)}>Legg til i ukesmeny</Button>
        <DialogDemo open={open} onOpenChange={setOpen} id={id} />
      </CardHeader>
    </Card>
  );
}
