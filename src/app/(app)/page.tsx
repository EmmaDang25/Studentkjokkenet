"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { MenuRecipes } from "@/convex/menus";

export function WeekdayHeader({ weekday }: { weekday: string }) {
  return <h2 className="mt-10 mb-5 font-bold">{weekday}</h2>;
}



export default function Home() {
  
  const deleteRecipe = useMutation(api.menus.deleteRecipe);
  
  const recipes = [
    {
      id: 1,
      name: "Spaghetti",
      image: "BILDET",
      ingredients: ["Spaghetti", "Vann"],
    },
    {
      id: 2,
      name: "Lasagne",
      image: "BILDET",
      ingredients: ["Lasagneplater", "Melk", "Tomatsaus", "Kjøttdeig"],
    },
    {
      id: 3,
      name: "Sodd",
      image: "BILDET",
      ingredients: ["Sodd", "Gulrøtter", "Potet"],
    },
  ];

// const addRecipe = useMutation(api.menus.addRecipe);
//  addRecipe({day: "monday", recipeId: "jx73djepsaqrh9nn9a2ts31vkd826sg5"});
  
  const menu = useQuery(api.menus.list);

  if(!menu) return <div>Loading ...</div>;

  return (
    <div>

      {Object.entries(menu).map(([day, recipes]) => (
        <div key={day + ""}>
          <WeekdayHeader key={"header-" + day} weekday={day + ""} />
          <Accordion type="single" key={day} collapsible>            
            {recipes.map((r) => (
              <AccordionItem key={r.id} value={r.id}>
                <AccordionTrigger>{r.title}</AccordionTrigger>
                <AccordionContent>
                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3">
                    <div className="rounded bg-white p-4 shadow">
                      <h4 className="font-bold">Ingredienser:</h4>
                      <ul>
                        {r.ingredients.map((i) => {
                          return <li key={"ingredients"+i}>{i.name + ": " + i.amount + " " + i.unit}</li>;
                        })}
                      </ul>
                    </div>
                    <div className="rounded bg-white p-4 shadow">
                      {" "}
                      <img
                        src={r.imageUrl || "https://avatar.vercel.sh/shadcn1"}
                        alt={r.title}
                        className="relative z-20 aspect-video w-full object-cover"
                      />{" "}
                    </div>
                    <div className="rounded bg-white p-4 shadow">
                      {" "}
                      <Button onClick={() => deleteRecipe({day: day as keyof MenuRecipes, index:0})}>- Fjern fra meny</Button>{" "}
                    </div>
                  </div>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
          <Button>+</Button>
        </div>
      ))}
    </div>

)}
