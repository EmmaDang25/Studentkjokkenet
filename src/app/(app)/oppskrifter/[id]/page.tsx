"use client";

import { RecipeEditor } from "@/components/recipe-editor";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { useQuery } from "convex/react";
import { useRouter } from "next/navigation";
import { use, useState } from "react";

type RecipePageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default function RecipePage({ params }: RecipePageProps) {
  const { id } = use(params);
  const recipe = useQuery(api.recipes.getRecipe, {
    recipeId: id as Id<"recipe">,
  });

  const router = useRouter();

  // Loading
  if (recipe === undefined) {
    return null;
  }

  // Invalid id
  if (recipe === null) {
    router.push("/oppskrifter");
    return null;
  }

  return <RecipeEditor recipe={recipe} />;
}
