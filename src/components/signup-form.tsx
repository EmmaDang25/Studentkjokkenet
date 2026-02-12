"use client";

import { Controller, useForm } from "react-hook-form";
import z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Field, FieldError, FieldGroup } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { useState } from "react";

const formSchema = z.object({
  name: z
    .string()
    .min(1, "Navnet må inneholde minst 1 bokstav")
    .max(30, "Navnet kan ha maks 30 bokstaver")
    .trim(),
  email: z.string().email(),
  password: z
    .string()
    .min(8, "Passordet må inneholde minst 8 bokstaver")
    .trim(),
});

type FormSchema = z.infer<typeof formSchema>;

export function SignupForm() {
  const form = useForm<FormSchema>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
    },
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  const onSubmit = async (values: FormSchema) => {
    setIsSubmitting(true);
    await authClient.signUp.email(
      {
        ...values,
      },
      {
        onError: () => {
          form.setError("email", { message: "Emailen er allerede i bruk" });
        },
      },
    );
    setIsSubmitting(false);
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
      <FieldGroup>
        <Controller
          name="name"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field>
              <Input
                placeholder="Skriv inn brukernavn"
                className="text-center text-lg font-medium"
                maxLength={30}
                autoFocus
                {...field}
              />
              {fieldState.invalid && (
                <FieldError
                  className="text-center"
                  errors={[fieldState.error]}
                />
              )}
            </Field>
          )}
        />
        <Controller
          name="email"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field>
              <Input
                type="email"
                placeholder="Skriv inn email"
                className="text-center text-lg font-medium"
                {...field}
              />
              {fieldState.invalid && (
                <FieldError
                  className="text-center"
                  errors={[fieldState.error]}
                />
              )}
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
                {...field}
              />
              {fieldState.invalid && (
                <FieldError
                  className="text-center"
                  errors={[fieldState.error]}
                />
              )}
            </Field>
          )}
        />
      </FieldGroup>
      <Button
        disabled={isSubmitting}
        type="submit"
        className="w-full py-3 font-semibold"
        size="lg"
      >
        Opprett bruker
      </Button>
    </form>
  );
}
