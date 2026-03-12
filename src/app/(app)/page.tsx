"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { MenuRecipes } from "@/convex/menus";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { generateShoppingList } from "@/lib/shopping-list";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useState } from "react";
import { toast } from "sonner";
import Link from "next/link";

type Weekday = { day: keyof MenuRecipes; dayNO: string };

const WEEKDAY_ORDER: Weekday[] = [
  { day: "monday", dayNO: "mandag" },
  { day: "tuesday", dayNO: "tirsdag" },
  { day: "wednesday", dayNO: "onsdag" },
  { day: "thursday", dayNO: "torsdag" },
  { day: "friday", dayNO: "fredag" },
  { day: "saturday", dayNO: "lørdag" },
  { day: "sunday", dayNO: "søndag" },
];

export default function Home() {
  const menu = useQuery(api.menus.list);

  if (!menu) return <div>Loading ...</div>;

  const shoppingList = generateShoppingList(menu).sort((a, b) =>
    a.name.localeCompare(b.name),
  );

  return (
    <div className="mb-8">
      <Tabs defaultValue="meny">
        <TabsList variant="line">
          <TabsTrigger value="meny">Meny</TabsTrigger>
          <TabsTrigger value="handleliste">Handleliste</TabsTrigger>
        </TabsList>
        <TabsContent value="meny">
          <h2 className="pt-4 text-3xl font-bold">Ukesmeny</h2>
          {WEEKDAY_ORDER.map(({ day, dayNO }) => {
            const recipes = menu[day];
            if (!recipes.length) {
              return;
            }
            return (
              <div key={day}>
                <h3 className="mt-10 mb-5 text-xl font-semibold capitalize">
                  {dayNO}
                </h3>
                <div className="space-y-4">
                  {recipes.map((recipe, index) => (
                    <Recipe key={index} {...recipe} day={day} index={index} />
                  ))}
                </div>
              </div>
            );
          })}
        </TabsContent>
        <TabsContent value="handleliste">
          <Card className="mt-6">
            <CardHeader>
              <CardTitle>Handleliste</CardTitle>
              <CardDescription>
                Inneholder alt du trenger for ukens meny
              </CardDescription>
            </CardHeader>

            <CardContent>
              <div className="grid grid-cols-3 gap-4">
                {shoppingList.length === 0 && (
                  <p className="text-muted-foreground text-sm">
                    Ingen ingredienser å handle!
                  </p>
                )}

                {shoppingList.map((ingredient, index) => (
                  <div
                    key={index}
                    className="bg-muted/40 flex gap-4 rounded-xl px-4 py-3 transition-colors"
                  >
                    <div className="font-medium capitalize">
                      {ingredient.name}
                    </div>
                    <div className="text-muted-foreground">
                      {ingredient.amount}
                    </div>
                    <div className="text-muted-foreground">
                      {ingredient.unit}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

type RecipeProps = MenuRecipes[keyof MenuRecipes][number] & {
  day: keyof MenuRecipes;
  index: number;
};

function Recipe({ id, title, imageUrl, ingredients, day, index }: RecipeProps) {
  const deleteRecipe = useMutation(api.menus.deleteRecipe);
  const [isDeleting, setIsDeleting] = useState(false);

  const onDelete = async () => {
    setIsDeleting(true);
    const toastId = toast.loading(`Fjerner ${title}`);
    await deleteRecipe({
      day,
      index,
    });
    setIsDeleting(false);
    toast.success(`Fjernet ${title}`, {
      id: toastId,
    });
  };

  return (
    <Accordion type="single" collapsible>
      <AccordionItem value={index + ""}>
        <AccordionTrigger>
          <span className="text-lg">{title}</span>
        </AccordionTrigger>
        <AccordionContent>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div className="rounded bg-white p-4 shadow">
              <img
                src={imageUrl || "https://avatar.vercel.sh/shadcn1"}
                alt={title}
                className="relative z-20 aspect-video w-full object-cover"
              />
            </div>
            <div className="flex flex-col rounded bg-white p-4 shadow">
              <h4 className="font-bold">Ingredienser:</h4>
              <ul>
                {ingredients.map((ingredient, index) => (
                  <li key={index}>
                    {ingredient.name +
                      ": " +
                      ingredient.amount +
                      " " +
                      ingredient.unit}
                  </li>
                ))}
              </ul>
              <div className="mt-auto self-end">
                <Button variant="link" asChild>
                  <Link href={`/oppskrifter/${id}`}>Oppskrift</Link>
                </Button>
                <Button
                  variant="destructive"
                  onClick={onDelete}
                  disabled={isDeleting}
                >
                  {isDeleting ? "Fjerner..." : "Fjern fra meny"}
                </Button>
              </div>
            </div>
          </div>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
