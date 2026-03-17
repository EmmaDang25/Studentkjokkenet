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
import { startTransition, useOptimistic } from "react";
import { useDebounce } from "use-debounce";
import {
  SidebarHeader,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Sidebar } from "@/components/ui/sidebar";
import { Slider } from "@/components/ui/slider";
import {
  parseAsArrayOf,
  parseAsBoolean,
  parseAsInteger,
  parseAsString,
  useQueryState,
} from "nuqs";
import { CoffeeIcon, Loader2Icon } from "lucide-react";
import Image from "next/image";
import { FunctionReturnType } from "convex/server";
import { Input } from "@/components/ui/input";

export default function CardImage() {
  const [difficultyLevel, setDifficultyLevel] = useQueryState(
    "vanskelighetsgrad",
    parseAsArrayOf(parseAsInteger).withDefault([1, 5]),
  );
  const [healthiness, setHealthiness] = useQueryState(
    "sunnhetsgrad",
    parseAsArrayOf(parseAsInteger).withDefault([1, 5]),
  );
  const [price, setPrice] = useQueryState(
    "pris",
    parseAsArrayOf(parseAsInteger).withDefault([0, 500]),
  );
  const [searchQuery, setSearchQuery] = useQueryState(
    "søk",
    parseAsString.withDefault(""),
  );
  const [debouncedSearchQuery] = useDebounce(searchQuery, 300);
  const [onlyFavorites, setOnlyFavorites] = useQueryState(
    "favoritter",
    parseAsBoolean.withDefault(false),
  );

  const recipes = useQuery(api.recipes.listRecipes, {
    filters: {
      difficultyLevel: {
        min: difficultyLevel[0],
        max: difficultyLevel[1],
      },
      healthiness: {
        min: healthiness[0],
        max: healthiness[1],
      },
      price: {
        min: price[0],
        max: price[1],
      },
    },
    searchQuery: debouncedSearchQuery,
    onlyFavorites,
  });

 

  return (
    <div className="relative">
      <SidebarProvider>
        <div className="flex w-full">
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
                value={difficultyLevel}
                onValueChange={setDifficultyLevel}
                className="mx-auto w-full max-w-xs"
              />
            </div>
            <div className="space-y-6 px-4 py-6">
              <label className="text-sm font-medium">Sunnhetsgrad</label>
              <Slider
                min={1}
                max={5}
                step={1}
                value={healthiness}
                onValueChange={setHealthiness}
                className="mx-auto w-full max-w-xs"
              />
            </div>
            <div className="space-y-6 px-4 py-6">
              <label className="text-sm font-medium">Pris (kr)</label>
              <Slider
                min={0}
                max={500}
                step={100}
                value={price}
                onValueChange={setPrice}
                className="mx-auto w-full max-w-xs"
              />
            </div>
            <div className="mt-4 ml-10 flex items-center space-x-2">
              <Switch
                id="favorites-only"
                checked={onlyFavorites}
                onCheckedChange={setOnlyFavorites}
              />
              <Label htmlFor="favorites-only">Mine Favoritter</Label>
            </div>
          </Sidebar>

          <div className="flex-1">
            <SidebarTrigger />
            <div className="mx-auto max-w-6xl space-y-6">
              <h1 className="text-center text-lg font-bold">
                Nyeste oppskrifter
              </h1>
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Søk"
              />
              <div className="flex flex-wrap justify-center gap-8">
                {recipes ? (
                  recipes.map((recipe) => (
                    <RecipeCard key={recipe.id} {...recipe} />
                  ))
                ) : (
                  <Loader2Icon className="h-4 w-4 animate-spin" />
                )}
              </div>
            </div>
          </div>
        </div>
      </SidebarProvider>
    </div>
  );
}

type RecipeCardProps = NonNullable<
  FunctionReturnType<typeof api.recipes.listRecipes>
>[number];

function RecipeCard({
  id,
  title,
  difficultyLevel,
  healthiness,
  timeMinutes,
  author,
  imageUrl,
  price,
  isFavorite,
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
    <Card key={id} className="relative max-w-md min-w-md pt-0">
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
