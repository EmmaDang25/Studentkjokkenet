"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
import { useQuery } from "convex/react";
import {
  SidebarHeader,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Sidebar } from "@/components/ui/sidebar";
import { Slider } from "@/components/ui/slider";

export default function CardImage() {
  const recipes = useQuery(api.recipes.listRecipes);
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
        </Sidebar>

        <div>
          <SidebarTrigger />
          <div>
            <h1 className="pb-10 text-center font-bold">
              {" "}
              Nyeste oppskrifter{" "}
            </h1>
            <div className="flex flex-wrap justify-center gap-8">
              {recipes.map((recipe) => (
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
                    <Button onClick={() => setOpen(true)}>
                      Legg til i ukesmeny
                    </Button>
                    <DialogDemo open={open} onOpenChange={setOpen} />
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
