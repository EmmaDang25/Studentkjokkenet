"use client";

import { Controller, useForm } from "react-hook-form";
import z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Field, FieldError, FieldGroup } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { Alert, AlertDescription } from "./ui/alert";
import { AlertTriangleIcon } from "lucide-react";
import { useState } from "react";

const formSchema = z.object({
  email: z.string().email(),
  password: z
    .string()
    .min(8, "Passordet må inneholde minst 8 bokstaver")
    .trim(),
});

type FormSchema = z.infer<typeof formSchema>;

export function LoginForm() {
  const form = useForm<FormSchema>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  const onSubmit = async (values: FormSchema) => {
    setIsSubmitting(true);
    await authClient.signIn.email(
      {
        ...values,
      },
      {
        onError: () => {
          form.setError("root", { message: "Feil email eller passord" });
        },
      },
    );
    setIsSubmitting(false);
  };

  return (
    <form
      onSubmit={form.handleSubmit(onSubmit)}
      className="space-y-4"
      data-test="login-form"
    >
      <FieldGroup>
        <Controller
          name="email"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field>
              <Input
                type="email"
                placeholder="Skriv inn email"
                className="text-center text-lg font-medium"
                data-test="email"
                {...field}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
        <Controller
          name="password"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field>
              <Input
                type="password"
                placeholder="Skriv inn passord"
                className="text-center text-lg font-medium"
                data-test="password"
                {...field}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
      </FieldGroup>
      {form.formState.errors.root && (
        <Alert variant="destructive">
          <AlertTriangleIcon className="h-4 w-4" />
          <AlertDescription>
            {form.formState.errors.root.message}
          </AlertDescription>
        </Alert>
      )}
      <Button
        disabled={isSubmitting}
        type="submit"
        className="w-full py-3 font-semibold"
        size="lg"
        data-test="submit"
      >
        Logg inn
      </Button>
    </form>
  );
}
