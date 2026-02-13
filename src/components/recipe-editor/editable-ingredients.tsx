import { RecipeSchema } from "@/lib/validation/recipe";
import { Controller, useFieldArray, useFormContext } from "react-hook-form";
import { Field, FieldError, FieldGroup, FieldSet } from "../ui/field";
import { Input } from "../ui/input";
import { XIcon } from "lucide-react";
import { Button } from "../ui/button";
import { cn } from "@/lib/utils";

type EditableIngredientsProps = {
  isEditing: boolean;
  className?: string;
};

export function EditableIngredients({
  isEditing,
  className,
}: EditableIngredientsProps) {
  const { control } = useFormContext<RecipeSchema>();

  const { fields, append, remove } = useFieldArray({
    control,
    name: "ingredients",
  });

  return (
    <FieldSet
      className={cn(
        "border-border rounded-2xl border p-6 shadow-md",
        className,
      )}
    >
      <span className="text-2xl font-semibold">Ingredienser</span>

      {isEditing && (
        <div className="flex gap-4">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => append({ name: "", amount: 0, unit: "" })}
          >
            Legg til ingrediens
          </Button>
          <Button
            type="button"
            variant="destructive"
            size="sm"
            onClick={() => remove()}
          >
            Fjern alle
          </Button>
        </div>
      )}

      <FieldGroup className="gap-4">
        {fields.length === 0 && !isEditing && (
          <p className="text-muted-foreground text-sm">
            Ingen ingredienser lagt til.
          </p>
        )}

        {fields.map((field, index) => (
          <div
            key={field.id}
            className={cn(
              "flex gap-4 rounded-xl transition-colors",
              !isEditing && "bg-muted/40 gap-1.5 px-4 py-3",
            )}
          >
            {!isEditing && <span className="font-bold">{index + 1}.</span>}

            {isEditing ? (
              <Controller
                name={`ingredients.${index}.name`}
                control={control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid} className="flex-5">
                    <Input
                      {...field}
                      aria-invalid={fieldState.invalid}
                      placeholder="Mel"
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />
            ) : (
              <div className="font-medium">{field.name}</div>
            )}

            {isEditing ? (
              <Controller
                name={`ingredients.${index}.amount`}
                control={control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid} className="flex-2">
                    <Input
                      {...field}
                      type="number"
                      aria-invalid={fieldState.invalid}
                      placeholder="10"
                      value={Number.isNaN(field.value) ? "" : field.value}
                      onChange={(e) => field.onChange(parseInt(e.target.value))}
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />
            ) : (
              <div className="text-muted-foreground">{field.amount}</div>
            )}

            {isEditing ? (
              <Controller
                name={`ingredients.${index}.unit`}
                control={control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid} className="flex-1">
                    <Input
                      {...field}
                      aria-invalid={fieldState.invalid}
                      placeholder="kg"
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />
            ) : (
              <div className="text-muted-foreground">{field.unit}</div>
            )}

            {isEditing && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => remove(index)}
              >
                <XIcon />
              </Button>
            )}
          </div>
        ))}
      </FieldGroup>
    </FieldSet>
  );
}
