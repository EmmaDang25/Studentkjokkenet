import { RecipeSchema } from "@/lib/validation/recipe";
import { Controller, useFormContext, useWatch } from "react-hook-form";
import { Input } from "../ui/input";
import { Field, FieldError } from "../ui/field";

type EditableTitleProps = {
  isEditing: boolean;
};

export function EditableTitle({ isEditing }: EditableTitleProps) {
  const { control } = useFormContext<RecipeSchema>();

  const title = useWatch({
    control,
    name: "title",
  });

  if (!isEditing) {
    return <h2 className="text-3xl leading-tight font-bold">{title}</h2>;
  }

  return (
    <Controller
      control={control}
      name="title"
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <Input
            {...field}
            placeholder="Tittel"
            className="text-3xl font-bold"
            aria-invalid={fieldState.invalid}
          />
          {fieldState.error && <FieldError errors={[fieldState.error]} />}
        </Field>
      )}
    />
  );
}
