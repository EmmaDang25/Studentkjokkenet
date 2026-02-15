import { commentSchema, CommentSchema } from "@/lib/validation/comment";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { Field, FieldError, FieldLabel } from "../ui/field";
import { useState } from "react";
import { toast } from "sonner";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupTextarea,
} from "../ui/input-group";

type CommentFormProps = {
  onAddComment: (text: string) => void;
};

export function CommentForm({ onAddComment }: CommentFormProps) {
  const form = useForm<CommentSchema>({
    resolver: zodResolver(commentSchema),
    defaultValues: {
      text: "",
    },
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  const onSubmit = async (values: CommentSchema) => {
    setIsSubmitting(true);
    const toastId = toast.loading("Lagrer kommentar...");
    onAddComment(values.text);
    toast.success("Kommentar lagret", {
      id: toastId,
    });
    form.reset();
    setIsSubmitting(false);
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3">
      <h3 className="text-lg font-semibold">Legg igjen en kommentar</h3>

      <Controller
        control={form.control}
        name="text"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={field.name}>Kommentar</FieldLabel>
            <InputGroup>
              <InputGroupTextarea
                id={field.name}
                {...field}
                className="resize-none"
                rows={4}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
                    e.preventDefault();
                    form.handleSubmit(onSubmit)();
                  }
                }}
              />
              <InputGroupAddon align="block-end">
                <InputGroupButton
                  className="ml-auto"
                  size="sm"
                  type="submit"
                  variant="default"
                  disabled={isSubmitting}
                >
                  Send
                </InputGroupButton>
              </InputGroupAddon>
            </InputGroup>
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />
    </form>
  );
}
