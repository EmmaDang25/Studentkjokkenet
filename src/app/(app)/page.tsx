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
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function WeekdayHeader({ weekday }: { weekday: string }) {
  const capitalized = weekday.charAt(0).toUpperCase() + weekday.slice(1);
  return <h2 className="mt-10 mb-5 text-xl font-bold">{capitalized}</h2>;
}
type Weekday = keyof MenuRecipes;

const WEEKDAY_ORDER: Weekday[] = [
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
];

export default function Home() {
  const deleteRecipe = useMutation(api.menus.deleteRecipe);

  const menu = useQuery(api.menus.list);

  if (!menu) return <div>Loading ...</div>;

  const menuEntries = Object.entries(menu);
  const sortedEntries = menuEntries.sort(
    ([a], [b]) =>
      WEEKDAY_ORDER.indexOf(a as Weekday) - WEEKDAY_ORDER.indexOf(b as Weekday),
  );
  const shoppingList = generateShoppingList(menu);

  return (
    <div>
      <Tabs defaultValue="meny">
        <TabsList variant="line">
          <TabsTrigger value="meny">Meny</TabsTrigger>
          <TabsTrigger value="handleliste">Handleliste</TabsTrigger>
        </TabsList>
        <TabsContent value="meny">
          {sortedEntries.map(([day, recipes]) => (
            <div key={day + ""}>
              <WeekdayHeader key={"header-" + day} weekday={day + ""} />
              <Accordion type="single" key={day} collapsible>
                {recipes.map((r, index) => (
                  <AccordionItem key={index} value={r.id}>
                    <AccordionTrigger>
                      <span className="text-lg">{r.title}</span>
                    </AccordionTrigger>
                    <AccordionContent>
                      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                        <div className="rounded bg-white p-4 shadow">
                          <img
                            src={
                              r.imageUrl || "https://avatar.vercel.sh/shadcn1"
                            }
                            alt={r.title}
                            className="relative z-20 aspect-video w-full object-cover"
                          />
                        </div>
                        <div className="flex flex-col rounded bg-white p-4 shadow">
                          <h4 className="font-bold">Ingredienser:</h4>
                          <ul>
                            {r.ingredients.map((i, index) => {
                              return (
                                <li key={index}>
                                  {i.name + ": " + i.amount + " " + i.unit}
                                </li>
                              );
                            })}
                          </ul>
                          <Button
                            className="mt-auto self-end"
                            onClick={() =>
                              deleteRecipe({ day: day as Weekday, index: 0 })
                            }
                          >
                            Fjern fra meny
                          </Button>
                        </div>
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>
          ))}
        </TabsContent>
        <TabsContent value="handleliste">
          <Card className="mt-6">
            <CardHeader><CardTitle>Handleliste</CardTitle><CardDescription>Inneholder alt du trenger for ukens meny</CardDescription></CardHeader>
            
            <CardContent>
            <div className="space-y-4 grid grid-cols-3">
              {shoppingList.length === 0 && (
                <p className="text-muted-foreground text-sm">
                  Ingen ingredienser å handle!
                </p>
              )}

              {shoppingList.map((ingredient, index) => (
                <div
                  key={index}
                  className="bg-muted/40 flex gap-1.5 gap-4 rounded-xl px-4 py-3 transition-colors"
                >
                  <div className="font-medium capitalize">{ingredient.name}</div>
                  <div className="text-muted-foreground">
                    {ingredient.amount}
                  </div>
                  <div className="text-muted-foreground">{ingredient.unit}</div>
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
