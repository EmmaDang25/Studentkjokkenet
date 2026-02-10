import { createApi } from "@convex-dev/better-auth";
import schema from "@/convex/betterAuth/schema";
import { createAuthOptions } from "@/convex/betterAuth/auth";

export const {
  create,
  findOne,
  findMany,
  updateOne,
  updateMany,
  deleteOne,
  deleteMany,
} = createApi(schema, createAuthOptions);
