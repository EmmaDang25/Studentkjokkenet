import { commentSchema, CommentSchema } from "@/lib/validation/comment";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { Field, FieldError, FieldLabel } from "../ui/field";
import { Textarea } from "../ui/textarea";
import { Button } from "../ui/button";
import { useState } from "react";
import { toast } from "sonner";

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
            <Textarea id={field.name} {...field} />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />

      <Button type="submit" disabled={isSubmitting}>
        Send
      </Button>
    </form>
  );
}
