import { Id, TableNames } from "./_generated/dataModel";
import { internalMutation, MutationCtx } from "./_generated/server";
import { authComponent, createAuth } from "./auth";
import { fakerNB_NO as faker } from "@faker-js/faker";
import { createRecipe } from "./model/recipes";
import { createIngredient } from "./model/ingredients";
import { aggregateRatingByRecipe } from "./model/ratings";

export default internalMutation({
  args: {},
  handler: async (ctx) => {
    const testAccount = await getUser(
      ctx,
      "Test Account",
      "test_account@e2e.com",
      "password123",
    );
    const otherTestAccount = await getUser(
      ctx,
      "Other Test Account",
      "other_test_account@e2e.com",
      "password123",
    );

    await clearRecipes(ctx);
    await seedRecipes(ctx, otherTestAccount._id, 11);
  },
});

async function getUser(
  ctx: MutationCtx,
  name: string,
  email: string,
  password: string,
) {
  const testAccount = await ctx.db
    .query("user")
    .withIndex("by_email", (q) => q.eq("email", email))
    .unique();
  if (testAccount) {
    return testAccount;
  }

  const { auth } = await authComponent.getAuth(createAuth, ctx);
  await auth.api.signUpEmail({
    body: {
      name,
      email,
      password,
    },
  });

  const createdTestAccount = await ctx.db
    .query("user")
    .withIndex("by_email", (q) => q.eq("email", email))
    .unique();

  return createdTestAccount!;
}

async function clearRecipes(ctx: MutationCtx) {
  deleteTable(ctx, "recipe");
  deleteTable(ctx, "ingredient");
  deleteTable(ctx, "comment");
  deleteTable(ctx, "rating");
  await aggregateRatingByRecipe.clear(ctx);
}

async function deleteTable(ctx: MutationCtx, tablename: TableNames) {
  const rows = await ctx.db.query(tablename).collect();
  for (const row of rows) {
    await ctx.db.delete(tablename, row._id);
  }
}

async function seedRecipes(
  ctx: MutationCtx,
  authorId: Id<"user">,
  count: number,
) {
  faker.seed();

  for (let i = 0; i < count; ++i) {
    const {
      title,
      healthiness,
      difficultyLevel,
      timeMinutes,
      price,
      preparation,
      ingredients,
    } = generateRecipe();
    const recipeId = await createRecipe(
      ctx,
      title,
      healthiness,
      difficultyLevel,
      timeMinutes,
      price,
      preparation,
      authorId,
    );
    for (const { name, amount, unit } of ingredients) {
      await createIngredient(ctx, name, amount, unit, recipeId);
    }
  }
}

function generateRecipe() {
  const units = ["g", "kg", "ml", "dl", "stk", "ss", "ts"];

  const ingredients = Array.from({
    length: faker.number.int({ min: 3, max: 8 }),
  }).map(() => ({
    name: faker.food.ingredient(),
    amount: faker.number.float({ min: 0.5, max: 5, fractionDigits: 2 }),
    unit: faker.helpers.arrayElement(units),
  }));

  const preparation = faker.lorem.lines({ min: 3, max: 7 });

  return {
    title: faker.food.dish(),
    healthiness: faker.number.int({ min: 1, max: 5 }),
    difficultyLevel: faker.number.int({ min: 1, max: 5 }),
    timeMinutes: faker.number.int({ min: 10, max: 120 }),
    price: faker.number.float({ min: 50, max: 400, fractionDigits: 2 }),
    preparation,
    ingredients,
  };
}
