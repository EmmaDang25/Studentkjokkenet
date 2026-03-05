"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FavoriteButton } from "@/components/favorite-button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

import { DialogDemo } from "@/app/(app)/oppskrifter/dialog";
import { useState } from "react";
import {
  Card,
  CardAction,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { api } from "@/convex/_generated/api";
import { useMutation, useQuery } from "convex/react";
import { startTransition, useOptimistic, useState } from "react";
import {
  SidebarHeader,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Sidebar } from "@/components/ui/sidebar";
import { Slider } from "@/components/ui/slider";
import { FunctionReturnType } from "convex/server";

export default function CardImage() {
  const recipes = useQuery(api.recipes.listRecipes);
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);

  const [open, setOpen] = useState(false);

  if (recipes == undefined) {
    return null;
  }
  return (
    <div className="relative">
      <SidebarProvider>
        <Sidebar>
          <SidebarHeader>
            <div className="px-4 py-4 text-lg font-bold">Filter</div>
          </SidebarHeader>
          <div className="space-y-6 px-4 py-6">
            <label className="text-sm font-medium">Vanskelighetsgrad</label>
            <Slider
              min={1}
              max={5}
              step={1}
              defaultValue={[1, 5]}
              className="mx-auto w-full max-w-xs"
            />
          </div>
          <div className="space-y-6 px-4 py-6">
            <label className="text-sm font-medium">Sunnhetsgrad</label>
            <Slider
              min={1}
              max={5}
              step={1}
              defaultValue={[1, 5]}
              className="mx-auto w-full max-w-xs"
            />
          </div>
          <div className="space-y-6 px-4 py-6">
            <label className="text-sm font-medium">Pris (kr)</label>
            <Slider
              min={0}
              max={500}
              step={100}
              defaultValue={[0, 500]}
              className="mx-auto w-full max-w-xs"
            />
          </div>

          <div className="mt-4 ml-10 flex items-center space-x-2">
            <Switch
              id="favorites-only"
              checked={showFavoritesOnly}
              onCheckedChange={setShowFavoritesOnly}
            />
            <Label htmlFor="favorites-only">Mine favoritter</Label>
          </div>
        </Sidebar>

        <div className="mx-auto w-full max-w-7xl px-4">
          <SidebarTrigger />
          <div>
            <h1 className="pb-10 text-center font-bold">
              {showFavoritesOnly ? "Mine favoritter" : "Nyeste oppskrifter"}
            </h1>
            <div className="flex flex-wrap justify-center gap-8">
              {recipes.map((recipe) => (
                <RecipeCard key={recipe.id} {...recipe} />
              ))}
            </div>
          </div>
        </div>
      </SidebarProvider>
    </div>
  );
}

type RecipeCardProps = FunctionReturnType<
  typeof api.recipes.listRecipes
>[number];

function RecipeCard({
  id,
  title,
  difficultyLevel,
  healthiness,
  timeMinutes,
  author,
  imageUrl,
  averageRating,
  isFavorite,
}: RecipeCardProps) {
  const toggleFavorite = useMutation(api.favorites.toggleFavorite);
  const [optimisticFavorite, setOptimisticFavorite] = useOptimistic(isFavorite);

  console.log(isFavorite);

  const onFavorite = async (newState: boolean) => {
    startTransition(async () => {
      setOptimisticFavorite(newState);
      await toggleFavorite({
        recipeId: id,
      });
    });
  };

  return (
    <Card key={id} className="relative max-w-md min-w-md">
      <img
        src={imageUrl || "https://avatar.vercel.sh/shadcn1"}
        alt="Event cover"
        className="relative z-20 aspect-video w-full object-cover"
      />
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
            <li>sunnhet: {healthiness}</li>
            <li>vanskelighetsgrad: {difficultyLevel}</li>
            <li>tidsbruk: {timeMinutes} min</li>
          </ul>
        </CardDescription>
        <Button asChild>
          <Link href={`/oppskrifter/${id}`} data-test="detail-link">
            Trykk for å se mer
          </Link>
        </Button>
      </CardHeader>
    </Card>
  );
}
