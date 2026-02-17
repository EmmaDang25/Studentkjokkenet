import z from "zod";

export const recipeSchema = z.object({
  title: z
    .string()
    .min(2, "Tittelen må være minst 2 tegn")
    .max(30, "Tittelen kan ikke være mer enn 30 tegn"),
  price: z.number().positive("Prisen må være positiv"),
  timeMinutes: z
    .number()
    .min(1, "Tidsanslaget må være mer enn 0 minutter")
    .max(3000, "Tidsanslaget kan ikke være mer enn 50 timer (3000 minutter)"),
  difficultyLevel: z
    .number()
    .min(1, "Vanskelighestgraden må minst være 1")
    .max(5, "Vanskelighetsgraden må maks være 5"),
  healthiness: z
    .number()
    .min(1, "Sunnhetsgraden må minst være 1")
    .max(5, "Sunnhetsgraden må maks være 5"),
  ingredients: z.array(
    z.object({
      id: z.string().optional(),
      name: z
        .string()
        .min(2, "Ingrediensnavnet må være minst 2 tegn")
        .max(30, "Ingrediensnavnet kan ikke være mer enn 30 tegn"),
      amount: z.number().positive("Mengden må være positiv"),
      unit: z
        .string()
        .min(1, "Enheten må være minst 1 tegn")
        .max(10, "Enheten kan ikke være mer enn 10 tegn"),
    }),
  ),
  preparation: z
    .string()
    .min(10, "Fremgangsmåten må være minst 10 tegn")
    .max(10000, "Fremgangsmåten kan ikke være mer enn 10 000 tegn"),
  image: z
    .instanceof(File)
    .refine((file) => file.size < 5_000_000, "Bildet må være <5MB")
    .or(z.string())
    .nullable(),
});

export type RecipeSchema = z.infer<typeof recipeSchema>;
