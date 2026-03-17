"use client";

import { useDebugValue, useEffect, useRef, useState } from "react";
import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useMutation, useQuery } from "convex/react";
import { toast } from "sonner";
import { Loader2Icon } from "lucide-react";
import { EditIcon } from "lucide-react";
import { RecipeCard } from "@/components/recipe-card";
import { betterAuth, trim } from "better-auth";
import { authClient } from "@/lib/auth-client";
import z from "zod";


const ProfileSchema = z.object({
  username: z
    .string()
    .min(1, "Navnet må inneholde minst 1 bokstav")
    .max(30, "Navnet må ha maks 30 bokstaver")
    .trim(), 
  email: z.string().email(),
}); 

type ProfileSchema = z.infer<typeof ProfileSchema>

export default function Profile() {
  const myRecipes = useQuery(api.recipes.listMyRecipes);
  const loadingToastId = useRef<string | number | null>(null);
  const userInformation = useQuery(api.users.getUserInformation);
  const editUserInformation = useMutation(api.users.editUserInformation);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  //const [setFormValues] = useState({ username: "", email: "" });
  const [formValues, setFormValues] = useState<ProfileSchema> ({
    username: "",
    email: "",
  })
 



  useEffect(() => {
    if (myRecipes === undefined && loadingToastId.current === null) {
      loadingToastId.current = toast.loading("Laster inn...");
      return;
    }

    if (myRecipes !== undefined && loadingToastId.current !== null) {
      toast.dismiss(loadingToastId.current);
      loadingToastId.current = null;
    }
  }, [myRecipes]);

  useEffect(() => {
    if (!userInformation) {
      return;
    }

    setFormValues({
      username: userInformation.username,
      email: userInformation.email,
    });
  }, [userInformation]);

  if (myRecipes === undefined) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2Icon className="h-4 w-4 animate-spin" />
      </div>
    );
  }

  const onSaveUserInformation = async () => {
    const username = formValues.username.trim();
    const email = formValues.email.trim();

    if (!username || !email) {
      toast.error("Brukernavn og email må fylles ut");
      return;
    }
    setIsSaving(true);
    await authClient.changeEmail(
      {
        newEmail: formValues.email,
      },
      {
        onError: () => {
          toast.error("Emailen er allerede i bruk");
        },
      },
    );
    setIsSaving(false);
    try {
      setIsSaving(false); 
      await editUserInformation({ username });
      toast.success("Brukernavn og email er oppdatert!");
      setIsEditing(false);
    } catch {
      toast.error("Kunne ikke oppdatere brukerinformasjon");
    } finally {
      setIsSaving(false);
    }
  };


  return (
    <div className="space-y-6">
      <Button onClick={() => window.history.back()}>Tilbake</Button>
      <div className="space-y-1 rounded-md border p-4">
        <div className="mb-2 flex items-start justify-between">
          <h2 className="text-lg font-medium">Brukerinformasjon</h2>
          <Button
            variant="secondary"
            className="flex items-center gap-2"
            onClick={() => setIsEditing(true)}
            disabled={!userInformation || isEditing}
          >
            <EditIcon className="h-4 w-4" />
            Rediger
          </Button>
        </div>
        {userInformation ? (
          isEditing ? (
            <div className="space-y-3">
              <div className="space-y-1">
                <p className="text-sm font-medium">Brukernavn</p>
                <Input
                  value={formValues.username}
                  onChange={(event) =>
                    setFormValues((current) => ({
                      ...current,
                      username: event.target.value,
                    }))
                  }
                  placeholder="Skriv brukernavn"
                />
              </div>

              <div className="space-y-1">
                <p className="text-sm font-medium">E-post</p>
                <Input
                  type="email"
                  value={formValues.email}
                  onChange={(event) =>
                    setFormValues((current) => ({
                      ...current,
                      email: event.target.value,
                    }))
                  }
                  placeholder="Skriv e-post"
                />
              </div>

              <div className="flex gap-2">
                <Button onClick={onSaveUserInformation} disabled={isSaving}>
                  {isSaving ? "Lagrer..." : "Lagre"}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setIsEditing(false);
                    setFormValues({
                      username: userInformation.username,
                      email: userInformation.email,
                    });
                  }}
                  disabled={isSaving}
                >
                  Avbryt
                </Button>
              </div>
            </div>
          ) : (
            <>
              <p>Navn: {userInformation.username}</p>
              <p>E-post: {userInformation.email}</p>
            </>
          )
        ) : (
          <p>Fant ikke brukerinformasjon.</p>
        )}
      </div>

      
     
     

      <div className="mt-20 space-y-8">
        <h1 className="text-2xl font-semibold">Mine oppskrifter</h1>
      </div>

      

 
      {myRecipes.length === 0 ? (
        <p>Ingen oppskrifter publisert.</p>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {myRecipes.map((recipe) => (
            <RecipeCard key={recipe.id} {...recipe} />
          ))}
        </div>
      )}
    </div>
  );
}




