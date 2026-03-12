"use client";

import { api } from "@/convex/_generated/api";
import { RecipeSchema, recipeSchema } from "@/lib/validation/recipe";
import { zodResolver } from "@hookform/resolvers/zod";
import { FunctionArgs, FunctionReturnType } from "convex/server";
import {
  startTransition,
  useEffect,
  useEffectEvent,
  useOptimistic,
  useState,
} from "react";
import { FormProvider, useForm } from "react-hook-form";
import { EditableImage } from "./editable-image";
import { Button } from "../ui/button";
import { EditIcon } from "lucide-react";
import { EditableTitle } from "./editable-title";
import { StickySaveBar } from "./sticky-save-bar";
import { useMutation, useQuery } from "convex/react";
import { EditableMetadata } from "./editable-metadata";
import { StarRating } from "./star-rating";
import { EditableIngredients } from "./editable-ingredients";
import { Id } from "@/convex/_generated/dataModel";
import { EditablePreparation } from "./editable-preparation";
import { Separator } from "../ui/separator";
import { FavoriteButton } from "../favorite-button";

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
  const toggleFavorite = useMutation(api.favorites.toggleFavorite);
  const deleteRecipe = useMutation(api.recipes.deleteRecipe);
  const user = useQuery(api.users.getCurrentUser);
  const [optimisticIsFavorite, setOptimisticIsFavorite] = useOptimistic(
    recipe.isFavorite,
  );

  const handleFavoriteChange = async (nextPressed: boolean) => {
    startTransition(async () => {
      setOptimisticIsFavorite(nextPressed);
      await toggleFavorite({ recipeId: recipe.id });
    });
  };

  const onCancel = () => {
    form.reset();
    setIsEditing(false);
  };

  const onSubmit = async (values: RecipeSchema) => {
    console.table(values);
    if (!form.formState.isDirty) {
      return;
    }

    setIsSaving(true);
    const patch: UpdateRecipePatch = {};
    let removeImage = false;

    if (form.getFieldState("title").isDirty) {
      patch.title = values.title;
    }
    if (form.getFieldState("image").isDirty) {
      if (!values.image) {
        removeImage = true;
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
    if (form.getFieldState("healthiness").isDirty) {
      patch.healthiness = values.healthiness;
    }
    if (form.getFieldState("difficultyLevel").isDirty) {
      patch.difficultyLevel = values.difficultyLevel;
    }
    if (form.getFieldState("timeMinutes").isDirty) {
      patch.timeMinutes = values.timeMinutes;
    }
    if (form.getFieldState("price").isDirty) {
      patch.price = values.price;
    }
    if (form.getFieldState("preparation").isDirty) {
      patch.preparation = values.preparation;
    }

    const updatedIngredients = values.ingredients.map((ingredient) => ({
      id: ingredient.id ? (ingredient.id as Id<"ingredient">) : undefined,
      name: ingredient.name,
      amount: ingredient.amount,
      unit: ingredient.unit,
    }));

    await updateRecipe({
      id: recipe.id,
      removeImage,
      patch,
      updatedIngredients,
    });
    setIsSaving(false);
    setIsEditing(false);
    form.reset(values);
  };

  const isAuthor = user?._id === recipe.author.id;

  return (
    <FormProvider {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-16">
        <div className="mx-auto max-w-4xl space-y-4">
          <Button type="button" onClick={() => window.history.back()}>
            Tilbake
          </Button>

          <EditableImage isEditing={isEditing} />
        </div>

        <div className="border-border mx-auto max-w-4xl space-y-8 rounded-2xl border p-6 shadow-md">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <EditableTitle isEditing={isEditing} />
                {!isEditing && (
                  <FavoriteButton
                    pressed={optimisticIsFavorite}
                    onPressedChange={(nextPressed) =>
                      void handleFavoriteChange(nextPressed)
                    }
                  />
                )}
              </div>
              <div className="flex gap-2">
              {!isEditing && isAuthor && (
                  <Button
                    variant="secondary"
                    onClick={() => setIsEditing(true)}
                    className="flex items-center gap-2"
                  >
                    <EditIcon className="h-4 w-4" />
                    Rediger
                  </Button>
              )}
              {!isEditing && (isAuthor || user?.isAdmin) && (
                  <Button
                    variant="destructive"
                    onClick={async () => {
                      const confirmed = confirm("Er du sikker på at du vil slette oppskriften?");
                      if (confirmed) {
                        await deleteRecipe({ recipeId: recipe.id });
                        window.history.back();
                      }
                    }}
                  >
                    Slett oppskrift
                  </Button>
                )}
                </div>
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

        <Separator />

        <div className="flex items-start gap-6">
          <EditableIngredients
            isEditing={isEditing}
            className="sticky top-4 flex-3"
          />
          <EditablePreparation
            isEditing={isEditing}
            className="flex-4 rounded-2xl border p-6"
          />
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
