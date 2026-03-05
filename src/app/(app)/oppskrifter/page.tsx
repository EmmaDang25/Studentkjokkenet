"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { api } from "@/convex/_generated/api";
import { useQuery } from "convex/react";
import {
  SidebarHeader,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Sidebar } from "@/components/ui/sidebar";
import { Slider } from "@/components/ui/slider";
import { parseAsArrayOf, parseAsInteger, useQueryState } from "nuqs";
import { CoffeeIcon, Loader2Icon } from "lucide-react";
import Image from "next/image";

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
    onlyFavorites: false,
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
          </Sidebar>

          <div className="flex-1">
            <SidebarTrigger />
            <div>
              <h1 className="pb-10 text-center text-lg font-bold">
                Nyeste oppskrifter
              </h1>
              <div className="flex flex-wrap justify-center gap-8">
                {recipes ? (
                  recipes.map((recipe) => (
                    <Card
                      key={recipe.id}
                      className="relative max-w-md min-w-md pt-0"
                    >
                      <div className="relative aspect-video">
                        {recipe.imageUrl ? (
                          <Image
                            src={recipe.imageUrl}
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
                        <CardTitle>{recipe.title}</CardTitle>
                        <CardDescription>
                          <ul>
                            <li>Sunnhet: {recipe.healthiness}/5</li>
                            <li>
                              Vanskelighetsgrad: {recipe.difficultyLevel}/5
                            </li>
                            <li>Tidsbruk: {recipe.timeMinutes} min</li>
                            <li>Pris: {recipe.price} kr</li>
                            <li>Laget av: {recipe.author}</li>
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
