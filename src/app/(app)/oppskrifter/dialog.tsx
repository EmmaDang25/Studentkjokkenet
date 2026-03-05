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
import { Field, FieldGroup } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { addRecipe } from "@/convex/menus";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { useMutation, useQuery } from "convex/react";

export function DialogDemo({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
}) {
  const addRecipe = useMutation(api.menus.addRecipe);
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
            <Button
              onClick={() =>
                addRecipe({
                  day: "monday",
                  recipeId: "jd75b7ef6avz8kayp5g7586xw5826zgh" as Id<"recipe">,
                })
              }
            >
              mandag
            </Button>
            <Button type="submit">tirsdag</Button>
            <Button type="submit">onsdag</Button>
            <Button type="submit">torsdag</Button>
            <Button type="submit">fredag</Button>
            <Button type="submit">lørdag</Button>
            <Button type="submit">søndag</Button>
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
