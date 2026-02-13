"use client";

import { api } from "@/convex/_generated/api";
import { RecipeSchema, recipeSchema } from "@/lib/validation/recipe";
import { zodResolver } from "@hookform/resolvers/zod";
import { FunctionArgs, FunctionReturnType } from "convex/server";
import { useEffect, useEffectEvent, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { EditableImage } from "./editable-image";
import { Button } from "../ui/button";
import { EditIcon } from "lucide-react";
import { EditableTitle } from "./editable-title";
import { StickySaveBar } from "./sticky-save-bar";
import { useMutation } from "convex/react";
import { EditableMetadata } from "./editable-metadata";
import { StarRating } from "./star-rating";

type UpdateRecipePatch = FunctionArgs<typeof api.recipes.updateRecipe>["patch"];

type RecipeEditorProps = {
  recipe: NonNullable<FunctionReturnType<typeof api.recipes.getRecipe>>;
};

export function RecipeEditor({ recipe }: RecipeEditorProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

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

  const onRecipeUpdate = useEffectEvent(() => {
    form.reset({
      title: recipe.title,
      difficultyLevel: recipe.difficultyLevel,
      healthiness: recipe.healthiness,
      image: recipe.imageUrl,
      ingredients: recipe.ingredients,
      preparation: recipe.preparation,
      price: recipe.price,
      timeMinutes: recipe.timeMinutes,
    });
  });

  useEffect(() => {
    onRecipeUpdate();
  }, [recipe]);

  const updateRecipe = useMutation(api.recipes.updateRecipe);
  const generateUploadUrl = useMutation(api.recipes.generateUploadUrl);

  const onCancel = () => {
    form.reset();
    setIsEditing(false);
  };

  const onSubmit = async (values: RecipeSchema) => {
    if (!form.formState.isDirty) {
      return;
    }

    setIsSaving(true);
    const patch: UpdateRecipePatch = {};
    if (form.getFieldState("title").isDirty) {
      patch.title = values.title;
    }
    if (form.getFieldState("image").isDirty) {
      if (!values.image) {
        patch.removeImage = true;
      } else if (values.image instanceof File) {
        const uploadUrl = await generateUploadUrl();
        if (uploadUrl) {
          const result = await fetch(uploadUrl, {
            method: "POST",
            headers: { "Content-Type": values.image.type },
            body: values.image,
          });
          const { storageId } = await result.json();
          patch.imageId = storageId;
        }
      }
    }

    await updateRecipe({
      id: recipe.id,
      patch,
    });
    setIsSaving(false);
    setIsEditing(false);
    form.reset(values);
  };

  return (
    <FormProvider {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8 pb-28">
        <div className="mx-auto max-w-3xl">
          <EditableImage isEditing={isEditing} />
        </div>

        <div className="border-border mx-auto max-w-3xl space-y-8 rounded-2xl border p-6 shadow-md">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <EditableTitle isEditing={isEditing} />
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

            <div className="flex items-center gap-2 text-sm">
              <StarRating value={recipe.averageRating ?? 0} />
              <span className="text-muted-foreground">
                {recipe.averageRating !== null
                  ? recipe.averageRating.toFixed(1)
                  : "Ingen vurderinger"}
              </span>
            </div>
          </div>

          <EditableMetadata isEditing={isEditing} />
        </div>

        {isEditing && (
          <StickySaveBar
            onCancel={onCancel}
            saving={isSaving}
            disabled={!form.formState.isDirty}
          />
        )}
      </form>
    </FormProvider>
  );
}
