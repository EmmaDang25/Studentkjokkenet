"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FieldGroup } from "@/components/ui/field";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { useMutation, useQuery } from "convex/react";

export function DialogDemo({
  open,
  onOpenChange,
  id,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  id: Id<"recipe">;
}) {
  const addRecipe = useMutation(api.menus.addRecipe);
  const days = [
    {
      day: "monday",
      dayNO: "mandag",
    },
    {
      day: "tuesday",
      dayNO: "tirsdag",
    },
    {
      day: "wednesday",
      dayNO: "onsdag",
    },
    {
      day: "thursday",
      dayNO: "torsdag",
    },
    {
      day: "friday",
      dayNO: "fredag",
    },
    {
      day: "saturday",
      dayNO: "lørdag",
    },
    {
      day: "sunday",
      dayNO: "søndag",
    },
  ] as const;
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <form>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Legg til i ukesmeny</DialogTitle>
            <DialogDescription>
              Klikk på dagene du ønsker å legge oppskriften til i
            </DialogDescription>
          </DialogHeader>
          <FieldGroup>
            {days.map(({ day, dayNO }) => (
              <Button
                key={day}
                onClick={() =>
                  addRecipe({
                    day,
                    recipeId: id,
                  })
                }
              >
                {dayNO}
              </Button>
            ))}
          </FieldGroup>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Cancel</Button>
            </DialogClose>
            {/* <Button type="submit">Save changes</Button> */}
          </DialogFooter>
        </DialogContent>
      </form>
    </Dialog>
  );
}
