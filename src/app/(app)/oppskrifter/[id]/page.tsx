"use client";

import { RecipeEditor } from "@/components/recipe-editor";
import { RecipeReviews } from "@/components/recipe-reviews";
import { Separator } from "@/components/ui/separator";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { useQuery } from "convex/react";
import { useRouter } from "next/navigation";
import { use } from "react";
import { redirect } from "next/navigation";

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
    redirect("/oppskrifter");
  }

  return (
    <div className="space-y-16">
      <RecipeEditor recipe={recipe} />
      <Separator />
      <RecipeReviews
        recipeId={recipe.id}
        givenRating={recipe.givenRating}
        comments={recipe.comments}
      />
    </div>
  );
}
