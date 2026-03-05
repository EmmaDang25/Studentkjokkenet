"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FavoriteButton } from "@/components/favorite-button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

import {
  Card,
  CardAction,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { useMutation, useQuery } from "convex/react";
import { startTransition, useOptimistic, useState } from "react";
import {
  SidebarHeader,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Sidebar } from "@/components/ui/sidebar";
import { Slider } from "@/components/ui/slider";

export default function CardImage() {
  const recipes = useQuery(api.recipes.listRecipes);
  const favorites = useQuery(api.favorites.listFavorites, {});
  const toggleFavorite = useMutation(api.favorites.toggleFavorite);
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const favoriteRecipeIds = (favorites ?? []).map((favorite) => favorite.recipeId);
  const [optimisticFavoriteRecipeIds, setOptimisticFavoriteRecipeIds] =
    useOptimistic(favoriteRecipeIds);
  const favoriteRecipeIdSet = new Set(optimisticFavoriteRecipeIds);
  const filteredRecipes = showFavoritesOnly
    ? (recipes ?? []).filter((recipe) => favoriteRecipeIdSet.has(recipe.id))
    : recipes ?? [];

  const handleFavoriteChange = async (
    recipeId: Id<"recipe">,
    nextPressed: boolean,
  ) => {
    startTransition(async () => {
      setOptimisticFavoriteRecipeIds((prev) =>
        nextPressed
          ? prev.includes(recipeId)
            ? prev
            : [recipeId, ...prev]
          : prev.filter((id) => id !== recipeId),
      );

      try {
        await toggleFavorite({ recipeId });
      } catch {
        setOptimisticFavoriteRecipeIds(favoriteRecipeIds);
      }
    });
  };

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

          
        <div className="ml-10 mt-4 flex items-center space-x-2">
          <Switch id="favorites-only"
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
              {filteredRecipes.map((recipe) => (
                <Card key={recipe.id} className="relative max-w-md min-w-md">
                  <img
                    src={recipe.imageUrl || "https://avatar.vercel.sh/shadcn1"}
                    alt="Event cover"
                    className="relative z-20 aspect-video w-full object-cover"
                  />
                  <CardHeader>
                    <CardAction>
                      <Badge variant="secondary"> </Badge>
                    </CardAction>
                    <CardTitle>{recipe.title}</CardTitle>
                  <div className="absolute right-2 z-30 flex">
                    <FavoriteButton
                      pressed={favoriteRecipeIdSet.has(recipe.id)}
                      onPressedChange={(nextPressed) =>
                        void handleFavoriteChange(recipe.id, nextPressed)
                      }
                    />
                  </div>
                    <CardDescription>
                      <ul>
                        <li>sunnhet: {recipe.healthiness}</li>
                        <li>vanskelighetsgrad: {recipe.difficultyLevel}</li>
                        <li>tidsbruk: {recipe.timeMinutes} min</li>
                      </ul>
                    </CardDescription>
                    <Button asChild>
                      <Link
                        href={`/oppskrifter/${recipe.id}`}
                        data-test="detail-link"
                      >
                        Trykk for å se mer
                      </Link>
                    </Button>
                  </CardHeader>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </SidebarProvider>
    </div>
  );
}

