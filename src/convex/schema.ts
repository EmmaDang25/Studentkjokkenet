import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  users: defineTable({
    name: v.string(),
  }).index("by_name", ["name"]),
  recipe: defineTable({
    title: v.string(),
    healthiness: v.number(),
    difficultyLevel: v.number(),
    timeMinutes: v.number(),
    price: v.number(),
    preparation: v.string(),
    authorId: v.id("users"),
  }).index("by_title", ["title"]),
  ingredient: defineTable({
    name: v.string(),
    amount: v.number(),
    unit: v.string(),
    recipeId: v.id("recipe"),
  }).index("by_name", ["name"]),
},);
