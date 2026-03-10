"use client";

import Link from "next/link";
import Image from "next/image";
import { startTransition, useEffect, useOptimistic, useRef } from "react";
import { FunctionReturnType } from "convex/server";
import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";
import { useMutation, useQuery } from "convex/react";
import { toast } from "sonner";
import { CoffeeIcon, Loader2Icon } from "lucide-react";
import { FavoriteButton } from "@/components/favorite-button";
import { Badge } from "@/components/ui/badge";
import { EditIcon } from "lucide-react";
import {
  Card,
  CardAction,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";


export default function Profile() {
  const myRecipes = useQuery(api.recipes.listMyRecipes);
  const loadingToastId = useRef<string | number | null>(null);
  const userInformation = useQuery(api.users.getUserInformation);
  const editUserInformation = useMutation(api.users.editUserInformation); 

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

  if (myRecipes === undefined) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2Icon className="h-4 w-4 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Button onClick={() => window.history.back()}>Tilbake</Button>
    <div className="space-y-1 rounded-md border p-4">
        <h2 className="text-lg font-medium">Brukerinformasjon</h2>
        {userInformation ? (
          <>
            <p>Navn: {userInformation.username}</p>
            <p>E-post: {userInformation.email}</p>
          </>
        ) : (
          <p>Fant ikke brukerinformasjon.</p>
        )}
        <Button
                            variant="secondary"
                            className="flex items-center gap-2"
                          >
                            <EditIcon className="h-4 w-4" />
                            Rediger
                          </Button>
      </div>

      
     
     

      <div className="mt-30 space-y-8">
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




type RecipeCardProps = NonNullable<
  FunctionReturnType<typeof api.recipes.listMyRecipes>
>[number];

function RecipeCard({
  id,
  title,
  difficultyLevel,
  healthiness,
  timeMinutes,
  author,
  imageUrl,
  price,
  isFavorite,
}: RecipeCardProps) {
  const toggleFavorite = useMutation(api.favorites.toggleFavorite);
  const [optimisticFavorite, setOptimisticFavorite] = useOptimistic(isFavorite);

  const onFavorite = async (newState: boolean) => {
    startTransition(async () => {
      setOptimisticFavorite(newState);
      await toggleFavorite({
        recipeId: id,
      });
    });
  };

  return (
    <Card key={id} className="relative w-full pt-0">
      <div className="relative aspect-video">
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt="Oppskrift bilde"
            fill
            className="object-cover"
            priority
          />
        ) : (
          <div className="from-foreground flex h-full w-full items-center justify-center bg-linear-to-tr via-emerald-300 to-emerald-200">
            <div className="flex flex-col items-center justify-center gap-2 text-white opacity-80">
              <CoffeeIcon className="h-12 w-12" />
            </div>
          </div>
        )}
      </div>

      <CardHeader>
        <CardAction>
          <Badge variant="secondary"> </Badge>
        </CardAction>
        <CardTitle>{title}</CardTitle>
        <div className="absolute right-2 z-30 flex">
          <FavoriteButton
            pressed={optimisticFavorite}
            onPressedChange={onFavorite}
          />
        </div>
        <CardDescription>
          <ul>
            <li>Sunnhet: {healthiness}/5</li>
            <li>Vanskelighetsgrad: {difficultyLevel}/5</li>
            <li>Ridsbruk: {timeMinutes} min</li>
            <li>Pris: {price} kr</li>
            <li>Laget av: {author}</li>
          </ul>
        </CardDescription>
        <Button asChild>
          <Link href={`/oppskrifter/${id}`} data-test="detail-link">
            Trykk for å se mer
          </Link>
        </Button>
      </CardHeader>
    </Card>
  );
}

