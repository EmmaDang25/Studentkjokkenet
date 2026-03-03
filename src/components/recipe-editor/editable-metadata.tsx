import { cn } from "@/lib/utils";
import { RecipeSchema } from "@/lib/validation/recipe";
import { ChefHatIcon, ClockIcon, CoinsIcon, HeartIcon } from "lucide-react";
import { Controller, useFormContext, useWatch } from "react-hook-form";
import { Slider } from "../ui/slider";
import { Field, FieldError, FieldLabel } from "../ui/field";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "../ui/input-group";

type EditableMetadataProps = {
  isEditing: boolean;
};

export function EditableMetadata({ isEditing }: EditableMetadataProps) {
  const { control } = useFormContext<RecipeSchema>();

  const [healthiness, difficultyLevel, timeMinutes, price] = useWatch({
    control,
    name: ["healthiness", "difficultyLevel", "timeMinutes", "price"],
  });

  const getColor = (value: number) => {
    if (value <= 2) return "text-red-500";
    if (value === 3) return "text-yellow-500";
    return "text-green-500";
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-6">
        {isEditing ? (
          <>
            <Controller
              control={control}
              name="healthiness"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>Sunnhetsgrad</FieldLabel>
                  <Slider
                    id={field.name}
                    min={1}
                    step={1}
                    max={5}
                    value={[field.value]}
                    onValueChange={(v) => field.onChange(v[0])}
                    className="w-16"
                    aria-invalid={fieldState.invalid}
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <Controller
              control={control}
              name="difficultyLevel"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>
                    Vanskelighetsgrad
                  </FieldLabel>
                  <Slider
                    id={field.name}
                    min={1}
                    max={5}
                    step={1}
                    value={[field.value]}
                    onValueChange={(v) => field.onChange(v[0])}
                    className="w-16"
                    aria-invalid={fieldState.invalid}
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          </>
        ) : (
          <>
            <div className="flex gap-2 text-sm">
              <HeartIcon className={cn("h-5 w-5", getColor(healthiness))} />
              <span className="text-muted-foreground">
                {healthiness}/5 Sunnhetsgrad
              </span>
            </div>

            <div className="flex items-center gap-2 text-sm">
              <ChefHatIcon
                className={cn("h-5 w-5", getColor(5 - difficultyLevel))}
              />
              <span className="text-muted-foreground">
                {difficultyLevel}/5 Vanskelighetsgrad
              </span>
            </div>
          </>
        )}
      </div>

      <div className="flex gap-6 text-sm">
        {isEditing ? (
          <>
            <Controller
              control={control}
              name="timeMinutes"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>Tidsbruk</FieldLabel>
                  <InputGroup>
                    <InputGroupInput
                      id={field.name}
                      {...field}
                      type="number"
                      min={0}
                      className="w-20"
                      value={Number.isNaN(field.value) ? "" : field.value}
                      onChange={(e) => field.onChange(parseInt(e.target.value))}
                    />
                    <InputGroupAddon align="inline-end">
                      <InputGroupText>min</InputGroupText>
                    </InputGroupAddon>
                  </InputGroup>
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <Controller
              control={control}
              name="price"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>Pris</FieldLabel>
                  <InputGroup>
                    <InputGroupInput
                      id={field.name}
                      {...field}
                      min={0}
                      step={0.01}
                      className="w-24"
                      value={Number.isNaN(field.value) ? "" : field.value}
                      onChange={(e) => field.onChange(parseInt(e.target.value))}
                    />
                    <InputGroupAddon align="inline-end">
                      <InputGroupText>kr</InputGroupText>
                    </InputGroupAddon>
                  </InputGroup>
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          </>
        ) : (
          <>
            <div className="text-muted-foreground flex items-center gap-1.5">
              <ClockIcon className="h-4 w-4" />
              <span>{timeMinutes} min</span>
            </div>

            <div className="text-muted-foreground flex items-center gap-1.5">
              <CoinsIcon className="h-4 w-4 text-amber-500" />
              <span>{price.toFixed(2)} kr</span>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
