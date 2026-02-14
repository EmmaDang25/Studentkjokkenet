import { RecipeSchema } from "@/lib/validation/recipe";
import { Controller, useFormContext, useWatch } from "react-hook-form";
import { Field, FieldDescription, FieldError, FieldLabel } from "../ui/field";
import { Textarea } from "../ui/textarea";

type EditablePreparationProps = {
  isEditing: boolean;
  className?: string;
};

export function EditablePreparation({
  isEditing,
  className,
}: EditablePreparationProps) {
  const { control } = useFormContext<RecipeSchema>();

  const preparation = useWatch({
    control,
    name: "preparation",
  });

  const steps = preparation.split("\n").filter(Boolean);

  return (
    <Controller
      control={control}
      name="preparation"
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid} className={className}>
          <span className="text-2xl font-semibold">Oppskrift</span>
          <FieldDescription>
            {isEditing
              ? "Skriv stegene som trengs for å lage matretten. Skriv hvert steg på en egen linje."
              : "Følg stegene under for å lage retten"}
          </FieldDescription>

          {isEditing ? (
            <Textarea
              {...field}
              id={field.name}
              aria-invalid={fieldState.invalid}
              placeholder={"Kok opp vann i en kjele.\nHa pasta i kjelen.\n..."}
              className="min-h-30"
            />
          ) : (
            <div className="relative mt-6 space-y-6">
              {steps.length === 0 ? (
                <p className="text-muted-foreground italic">
                  Ingen steg lagt til enda.
                </p>
              ) : (
                steps.map((step, index) => (
                  <div key={index} className="relative pl-12">
                    {index !== steps.length - 1 && (
                      <div className="bg-border absolute top-8 left-4 h-full w-px" />
                    )}
                    <div className="bg-background absolute top-0 left-0 flex h-8 w-8 items-center justify-center rounded-full border text-sm font-medium">
                      {index + 1}
                    </div>

                    <div className="bg-muted/40 rounded-lg border px-3 py-2">
                      <p className="text-base leading-8">{step}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {isEditing && fieldState.invalid && (
            <FieldError errors={[fieldState.error]} />
          )}
        </Field>
      )}
    />
  );
}
