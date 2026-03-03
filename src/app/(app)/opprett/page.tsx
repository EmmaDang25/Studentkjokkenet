"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useEffect, useState } from "react";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useRouter } from "next/navigation";

const recipeFormSchema = z.object({
  title: z.union([
    z.literal(""),
    z
      .string()
      .min(2, { message: "Tittelen må være minst 2 tegn" })
      .max(30, { message: "Tittelen kan ikke være mer enn 30 tegn" }),
  ]),
  price: z.union([
    z.literal(""),
    z.coerce.number().positive({ message: "Prisen må være mer enn 0 kr" }),
  ]),
  timeMinutes: z.union([
    z.literal(""),
    z.coerce
      .number()
      .min(1, { message: "Tidsanslaget må være mer enn 0 minutter" })
      .max(3000, {
        message: "Tidsanslaget kan ikke være mer enn 50 timer (3000 minutter)",
      }),
  ]),
  difficulty: z.string().refine((val) => val !== "0" && val !== "", {
    message: "Du må velge en vanskelighetsgrad",
  }),
  healthiness: z.string().refine((val) => val !== "0" && val !== "", {
    message: "Du må velge en sunnhetsgrad",
  }),
  ingredientName: z.union([
    z.literal(""),
    z
      .string()
      .min(2, { message: "Ingrediensnavnet må være minst 2 tegn" })
      .max(30, { message: "Ingrediensnavnet kan ikke være mer enn 30 tegn" }),
  ]),
  amount: z.union([
    z.literal(""),
    z.coerce.number().positive({ message: "Mengden må være mer enn 0" }),
  ]),
  unit: z.union([
    z.literal(""),
    z
      .string()
      .min(0, { message: "Enheten må være minst 1 tegn" })
      .max(10, { message: "Enheten kan ikke være mer enn 10 tegn" }),
  ]),
  steps: z.union([
    z.literal(""),
    z
      .string()
      .min(10, { message: "Fremgangsmåten må være minst 10 tegn" })
      .max(10000, {
        message: "Fremgangsmåten kan ikke være mer enn 10 000 tegn",
      }),
  ]),
});

export default function Create() {
  const router = useRouter();
  const createRecipe = useMutation(api.recipes.createRecipe);
  const generateUploadUrl = useMutation(api.recipes.generateUploadUrl);

  const {
    register,
    control,
    formState: { errors },
    watch,
    setValue,
  } = useForm<z.infer<typeof recipeFormSchema>>({
    resolver: zodResolver(recipeFormSchema),
    mode: "onChange",
  });

  const ingredientName = watch("ingredientName") || "";
  const ingredientAmount = watch("amount") || "";
  const ingredientUnit = watch("unit") || "";
  const steps = watch("steps") || "";
  const title = watch("title") || "";
  const price = watch("price") || "";
  const timeMinutes = watch("timeMinutes");
  const difficulty = watch("difficulty");
  const healthiness = watch("healthiness");

  const [ingredients, setIngredients] = useState<
    { name: string; amount: string; unit: string }[]
  >([]);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [ingredientsError, setIngredientsError] = useState<string | null>(null);

  const addIngredient = () => {
    const trimmedName = ingredientName.trim();

    if (!trimmedName || trimmedName.length < 2 || trimmedName.length > 30) {
      return;
    }

    setIngredients((prev) => [
      ...prev,
      {
        name: trimmedName,
        amount: String(ingredientAmount).trim(),
        unit: ingredientUnit.trim(),
      },
    ]);
    setIngredientsError(null);
    setValue("ingredientName", "");
    setValue("amount", "");
    setValue("unit", "");
  };

  const removeIngredient = (index: number) => {
    setIngredients((prev) => prev.filter((_, i) => i !== index));
  };

  const clearAllIngredients = () => {
    setIngredients([]);
  };

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) {
      setImagePreview((prev) => {
        if (prev) {
          URL.revokeObjectURL(prev);
        }
        return null;
      });
      setImageFile(null);
      return;
    }

    const nextUrl = URL.createObjectURL(file);
    setImagePreview((prev) => {
      if (prev) {
        URL.revokeObjectURL(prev);
      }
      return nextUrl;
    });
    setImageFile(file);
  };

  const handlePublish = async () => {
    // Validate required fields
    if (!title || title.length < 2 || title.length > 30) {
      alert("Vennligst fyll inn en gyldig tittel (2-30 tegn)");
      return;
    }
    if (!timeMinutes || timeMinutes < 1 || timeMinutes > 3000) {
      alert("Vennligst fyll inn et gyldig tidsanslag (1-3000 minutter)");
      return;
    }
    if (!difficulty || difficulty === "0") {
      alert("Vennligst velg en vanskelighetsgrad");
      return;
    }
    if (!healthiness || healthiness === "0") {
      alert("Vennligst velg en sunnhetsgrad");
      return;
    }
    if (!steps || steps.length < 10 || steps.length > 10000) {
      alert("Vennligst fyll inn fremgangsmåte (10-10000 tegn)");
      return;
    }
    if (ingredients.length === 0) {
      setIngredientsError("Du må legge til minst én ingrediens");
      alert("Vennligst legg til minst én ingrediens");
      return;
    }
    setIngredientsError(null);

    setIsSubmitting(true);
    try {
      let imageId = undefined;

      // Upload image if present
      if (imageFile) {
        const uploadUrl = await generateUploadUrl();
        if (uploadUrl) {
          const result = await fetch(uploadUrl, {
            method: "POST",
            headers: { "Content-Type": imageFile.type },
            body: imageFile,
          });
          const { storageId } = await result.json();
          imageId = storageId;
        }
      }

      // Create recipe with ingredients
      const recipeIngredients = ingredients.map((ing) => ({
        name: ing.name,
        amount: ing.amount ? parseFloat(ing.amount) : 0,
        unit: ing.unit,
      }));

      await createRecipe({
        title,
        healthiness: parseInt(healthiness),
        difficultyLevel: parseInt(difficulty),
        timeMinutes: parseInt(String(timeMinutes)),
        price: price ? parseFloat(String(price)) : 0,
        preparation: steps,
        ingredients: recipeIngredients,
        imageId,
      });

      alert("Oppskrift opprettet!");
      router.push("/oppskrifter");
    } catch (error) {
      console.error("Error creating recipe:", error);
      alert("Noe gikk galt. Vennligst prøv igjen.");
    } finally {
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    return () => {
      if (imagePreview) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  return (
    <div className="space-y-6">
      <Button onClick={() => window.history.back()}>Tilbake</Button>
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-4">
          <h1 className="text-3xl font-bold">Opprett en oppskrift</h1>
          <Button
            onClick={handlePublish}
            disabled={isSubmitting}
            data-test="submit"
          >
            {isSubmitting ? "Publiserer..." : "Publiser"}
          </Button>
        </div>
        <div className="relative text-right">
          <label
            htmlFor="recipe-image"
            className="mb-1 block text-sm font-medium"
          >
            Last opp bilde
          </label>
          <Input
            id="recipe-image"
            type="file"
            accept="image/*"
            onChange={handleImageChange}
            data-test="image"
          />
          {imagePreview ? (
            <img
              src={imagePreview}
              alt="Forhandsvisning"
              className="absolute top-full right-6 mt-3 h-80 w-[28rem] rounded-md object-cover"
            />
          ) : null}
        </div>
      </div>

      <div>
        <label htmlFor="recipe-title" className="block">
          Tittel
        </label>
        <Input
          id="recipe-title"
          placeholder="Skriv inn tittel"
          className="w-82"
          data-test="title"
          {...register("title")}
        />
        {errors.title && (
          <p className="mt-1 text-sm text-red-600">{errors.title.message}</p>
        )}
      </div>
      <div className="flex gap-6">
        {/* Pris */}
        <div>
          <label htmlFor="price" className="mb-1 block">
            Pris (kr)
          </label>
          <Input
            id="price"
            type="number"
            placeholder="0"
            min={1}
            className="w-50"
            data-test="price"
            {...register("price")}
          />
          {errors.price && (
            <p className="mt-1 text-sm text-red-600">{errors.price.message}</p>
          )}
        </div>
      </div>
      <div className="flex gap-6">
        {/* Tidsanslag */}
        <div>
          <label htmlFor="timeMinutes" className="mb-1 block">
            Tidsanslag (min)
          </label>
          <Input
            id="timeMinutes"
            type="number"
            placeholder="30"
            min={1}
            className="w-50"
            data-test="time-minutes"
            {...register("timeMinutes")}
          />
          {errors.timeMinutes && (
            <p className="mt-1 text-sm text-red-600">
              {errors.timeMinutes.message}
            </p>
          )}
        </div>

        {/* Vanskelighetsgrad */}
        <div>
          <label htmlFor="difficulty" className="mb-1 block">
            Vanskelighetsgrad (1–5)
          </label>
          <Controller
            name="difficulty"
            control={control}
            render={({ field }) => (
              <Select onValueChange={field.onChange} value={field.value}>
                <SelectTrigger
                  className="w-[180px]"
                  data-test="difficulty-trigger"
                >
                  <SelectValue placeholder="0" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup data-test="difficulty-options">
                    <SelectItem value="1">1</SelectItem>
                    <SelectItem value="2">2</SelectItem>
                    <SelectItem value="3">3</SelectItem>
                    <SelectItem value="4">4</SelectItem>
                    <SelectItem value="5">5</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            )}
          />
          {errors.difficulty && (
            <p className="mt-1 text-sm text-red-600">
              {errors.difficulty.message}
            </p>
          )}
        </div>

        {/* Sunnhetsgrad */}
        <div>
          <label htmlFor="healthiness" className="mb-1 block">
            Sunnhetsgrad (1–5)
          </label>
          <Controller
            name="healthiness"
            control={control}
            render={({ field }) => (
              <Select onValueChange={field.onChange} value={field.value}>
                <SelectTrigger
                  className="w-[180px]"
                  data-test="healthiness-trigger"
                >
                  <SelectValue placeholder="0" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup data-test="healthiness-options">
                    <SelectItem value="1">1</SelectItem>
                    <SelectItem value="2">2</SelectItem>
                    <SelectItem value="3">3</SelectItem>
                    <SelectItem value="4">4</SelectItem>
                    <SelectItem value="5">5</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            )}
          />
          {errors.healthiness && (
            <p className="mt-1 text-sm text-red-600">
              {errors.healthiness.message}
            </p>
          )}
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <h2 className="text-xl font-semibold">Ingredienser</h2>
          {ingredientsError && (
            <p className="text-sm text-red-600">{ingredientsError}</p>
          )}
        </div>
        <div className="flex gap-6">
          <div>
            <label htmlFor="ingredient-name" className="mb-1 block">
              Navn
            </label>
            <Input
              id="ingredient-name"
              placeholder="Mel"
              className="w-48"
              data-test="ingredient-name"
              {...register("ingredientName")}
            />
            {errors.ingredientName && (
              <p className="mt-1 text-sm text-red-600">
                {errors.ingredientName.message}
              </p>
            )}
          </div>
          <div>
            <label htmlFor="ingredient-amount" className="mb-1 block">
              Mengde
            </label>
            <Input
              id="ingredient-amount"
              type="number"
              placeholder="2"
              className="w-24"
              data-test="ingredient-amount"
              {...register("amount")}
            />
            {errors.amount && (
              <p className="mt-1 text-sm text-red-600">
                {errors.amount.message}
              </p>
            )}
          </div>
          <div>
            <label htmlFor="ingredient-unit" className="mb-1 block">
              Enhet
            </label>
            <Input
              id="ingredient-unit"
              placeholder="dl"
              className="w-24"
              data-test="ingredient-unit"
              {...register("unit")}
            />
            {errors.unit && (
              <p className="mt-1 text-sm text-red-600">{errors.unit.message}</p>
            )}
          </div>
        </div>
        <div className="flex gap-2">
          <Button
            type="button"
            onClick={addIngredient}
            data-test="ingredient-submit"
          >
            Legg til ingrediens
          </Button>
          {ingredients.length > 0 && (
            <Button
              type="button"
              variant="destructive"
              onClick={clearAllIngredients}
            >
              Slett alle
            </Button>
          )}
        </div>
        <div className="flex gap-6">
          {ingredients.length > 0 ? (
            <div className="bg-muted/30 max-h-64 w-100 overflow-y-auto rounded-md border p-4">
              <h3 className="mb-2 font-semibold">Lagrede ingredienser</h3>
              <ul className="space-y-1 text-sm">
                {ingredients.map((ingredient, index) => (
                  <li
                    key={`${ingredient.name}-${index}`}
                    className="flex items-center gap-2"
                  >
                    <span>
                      <span className="font-bold">{index + 1}.</span>{" "}
                      {ingredient.amount ? `${ingredient.amount} ` : ""}
                      {ingredient.unit ? `${ingredient.unit} ` : ""}
                      {ingredient.name}
                    </span>
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      onClick={() => removeIngredient(index)}
                    >
                      Slett
                    </Button>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          <div className="ml-auto">
            <div className="mb-1 flex items-center gap-2">
              <label
                htmlFor="preparation"
                className="block text-xl font-semibold"
              >
                Fremgangsmåte
              </label>
              {errors.steps && (
                <p className="text-sm text-red-600">{errors.steps.message}</p>
              )}
            </div>
            <Textarea
              id="preparation"
              placeholder="Beskriv hvordan oppskriften lages..."
              className="border-input bg-background min-h-[200px] w-180 rounded-md border px-3 py-2 text-sm"
              data-test="preparation"
              {...register("steps")}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
