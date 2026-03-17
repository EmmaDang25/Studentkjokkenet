import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  recipe: defineTable({
    title: v.string(),
    healthiness: v.number(),
    difficultyLevel: v.number(),
    timeMinutes: v.number(),
    price: v.number(),
    preparation: v.string(),
    authorId: v.id("user"),
    imageId: v.optional(v.id("_storage")),
  })
    .index("by_title", ["title"])
    .index("by_price", ["price"])
    .index("by_authorId", ["authorId"])
    .searchIndex("title", {
      searchField: "title",
    }),
  ingredient: defineTable({
    name: v.string(),
    amount: v.number(),
    unit: v.string(),
    recipeId: v.id("recipe"),
  }).index("by_recipeId", ["recipeId"]),
  rating: defineTable({
    value: v.number(),
    recipeId: v.id("recipe"),
    userId: v.id("user"),
  }).index("by_recipe_user", ["recipeId", "userId"]),
  comment: defineTable({
    recipeId: v.id("recipe"),
    authorId: v.id("user"),
    text: v.string(),
  }).index("by_recipe", ["recipeId"]),
  user: defineTable({
    name: v.string(),
    email: v.string(),
    authId: v.string(),
    isAdmin: v.boolean(),
    menu: v.optional(
      v.object({
        monday: v.array(v.id("recipe")),
        tuesday: v.array(v.id("recipe")),
        wednesday: v.array(v.id("recipe")),
        thursday: v.array(v.id("recipe")),
        friday: v.array(v.id("recipe")),
        saturday: v.array(v.id("recipe")),
        sunday: v.array(v.id("recipe")),
      }),
    ),
  })
    .index("by_email", ["email"])
    .index("by_authId", ["authId"]),
  favorites: defineTable({
    recipeId: v.id("recipe"),
    userId: v.id("user"),
  })
    .index("by_recipe_user", ["recipeId", "userId"])
    .index("by_userId", ["userId"]),
});
