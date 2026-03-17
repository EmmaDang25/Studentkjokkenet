import { MenuRecipes } from "@/convex/menus";

export function generateShoppingList(menu: MenuRecipes) {
  const allIngredients = Object.values(menu).flatMap((recipes) =>
    recipes.flatMap((r) => r.ingredients),
  );

  const aggregate = allIngredients.reduce(
    (previous, current) => {
      const key = `${current.name.toLowerCase()}_${current.unit.toLowerCase()}`;
      if (previous[key]) {
        previous[key].amount += current.amount;
      } else {
        previous[key] = {
          name: current.name,
          unit: current.unit,
          amount: current.amount,
        };
      }

      return previous;
    },
    {} as Record<string, { name: string; unit: string; amount: number }>,
  );
  return Object.values(aggregate);
}
