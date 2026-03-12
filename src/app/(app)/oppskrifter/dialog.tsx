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
import { MenuRecipes } from "@/convex/menus";
import { useMutation } from "convex/react";
import { useState } from "react";
import { toast } from "sonner";

export function DialogDemo({
  open,
  onOpenChange,
  id,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  id: Id<"recipe">;
}) {
  const days = [
    {
      day: "monday",
      dayNO: "Mandag",
    },
    {
      day: "tuesday",
      dayNO: "Tirsdag",
    },
    {
      day: "wednesday",
      dayNO: "Onsdag",
    },
    {
      day: "thursday",
      dayNO: "Torsdag",
    },
    {
      day: "friday",
      dayNO: "Fredag",
    },
    {
      day: "saturday",
      dayNO: "Lørdag",
    },
    {
      day: "sunday",
      dayNO: "Søndag",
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
              <DayButton key={day} day={day} dayNO={dayNO} recipeId={id} />
            ))}
          </FieldGroup>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Lukk</Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </form>
    </Dialog>
  );
}

type DayButtonProps = {
  day: keyof MenuRecipes;
  dayNO: string;
  recipeId: Id<"recipe">;
};

function DayButton({ day, dayNO, recipeId }: DayButtonProps) {
  const addRecipe = useMutation(api.menus.addRecipe);
  const [isAdding, setIsAdding] = useState(false);

  const onAdd = async () => {
    setIsAdding(true);
    const toastId = toast.loading(`Legger til på ${dayNO}`);
    await addRecipe({
      recipeId,
      day,
    });
    setIsAdding(false);
    toast.success(`Lagt til på ${dayNO}`, {
      id: toastId,
    });
  };

  return (
    <Button onClick={onAdd} disabled={isAdding}>
      {isAdding ? "Legger til..." : dayNO}
    </Button>
  );
}
