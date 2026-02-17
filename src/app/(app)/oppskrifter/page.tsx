"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { api } from "@/convex/_generated/api";
import { useQuery } from "convex/react";

export default function CardImage() {
  const recipes = useQuery(api.recipes.listRecipes);
  if (recipes == undefined) {
    return null;
  }
  return (
    <div>
      <h1 className="pb-10 text-center font-bold"> Nyeste oppskrifter </h1>
      {recipes.map((recipe) => (
        <Card
          key={recipe.title}
          className="relative mx-auto w-full max-w-sm pt-0"
        >
          <div className="absolute inset-0 z-30 aspect-video bg-black/35" />
          <img
            src={recipe.imageUrl || "https://avatar.vercel.sh/shadcn1"}
            alt="Event cover"
            className="relative z-20 aspect-video w-full object-cover brightness-90 dark:brightness-30"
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
              <Link href={`/oppskrifter/${recipe.id}`}>
                {" "}
                Trykk for å se mer{" "}
              </Link>
            </Button>
          </CardHeader>
          <CardFooter>
            {/* <Button className="w-full">View Event</Button> */}
          </CardFooter>
        </Card>
      ))}
    </div>
  );
}
