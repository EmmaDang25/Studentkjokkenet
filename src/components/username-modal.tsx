import { Controller, useForm } from "react-hook-form";
import z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useUser } from "@/store/user";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldError, FieldGroup } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const formSchema = z.object({
  username: z
    .string()
    .min(1, "Navnet må inneholde minst 1 bokstav")
    .max(30, "Navnet kan ha maks 30 bokstaver")
    .trim(),
});

type FormSchema = z.infer<typeof formSchema>;

export function UsernameModal() {
  const form = useForm<FormSchema>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      username: "",
    },
  });

  const login = useUser((state) => state.login);
  const loginMutation = useMutation(api.users.login);

  const onSubmit = async (values: FormSchema) => {
    const userId = await loginMutation({ username: values.username });
    login(values.username, userId);
  };

  return (
    <Dialog open modal>
      <DialogContent className="sm:max-w-md [&>button]:hidden">
        <DialogHeader className="text-center">
          <DialogTitle className="text-2xl font-bold">
            Skriv inn brukernavn
          </DialogTitle>
          <DialogDescription>
            Brukernavnet kan være nytt eller eksisterende
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FieldGroup>
            <Controller
              name="username"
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
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          </FieldGroup>
          <Button type="submit" className="w-full font-semibold py-3" size="lg">
            Logg inn
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
