"use client";

import { api } from "@/convex/_generated/api";
import { RecipeSchema, recipeSchema } from "@/lib/validation/recipe";
import { zodResolver } from "@hookform/resolvers/zod";
import { FunctionReturnType } from "convex/server";
import { useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { EditableImage } from "./editable-image";
import { Button } from "../ui/button";
import { EditIcon } from "lucide-react";

type RecipeEditorProps = {
  recipe: NonNullable<FunctionReturnType<typeof api.recipes.getRecipe>>;
};

export function RecipeEditor({ recipe }: RecipeEditorProps) {
  const [isEditing, setIsEditing] = useState(false);

  const form = useForm<RecipeSchema>({
    resolver: zodResolver(recipeSchema),
    defaultValues: {
      title: recipe.title,
      difficultyLevel: recipe.difficultyLevel,
      healthiness: recipe.healthiness,
      image: recipe.imageUrl,
      ingredients: recipe.ingredients,
      preparation: recipe.preparation,
      price: recipe.price,
      timeMinutes: recipe.timeMinutes,
    },
  });

  const onSubmit = (values: RecipeSchema) => {
    console.log(values);
    setIsEditing(false);
  };

  return (
    <FormProvider {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <div className="mx-auto max-w-3xl">
          <EditableImage isEditing={isEditing} />
        </div>

        <div className="flex items-center justify-between">
          <div />
          {!isEditing && (
            <Button
              variant="secondary"
              onClick={() => setIsEditing(true)}
              className="flex items-center gap-2"
            >
              <EditIcon className="h-4 w-4" />
              Rediger
            </Button>
          )}
        </div>
      </form>
    </FormProvider>
  );
}
