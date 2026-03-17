import {
  AuthFunctions,
  createClient,
  GenericCtx,
} from "@convex-dev/better-auth";
import { DataModel } from "./_generated/dataModel";
import authSchema from "./betterAuth/schema";
import { betterAuth, BetterAuthOptions } from "better-auth/minimal";
import { convex } from "@convex-dev/better-auth/plugins";
import authConfig from "./auth.config";
import { components, internal } from "./_generated/api";
import { ConvexError } from "convex/values";

const authFunctions: AuthFunctions = internal.auth;

export const authComponent = createClient<DataModel, typeof authSchema>(
  components.betterAuth,
  {
    authFunctions,
    local: { schema: authSchema },
    verbose: true,
    triggers: {
      user: {
        onCreate: async (ctx, authUser) => {
          await ctx.db.insert("user", {
            name: authUser.name,
            email: authUser.email,
            authId: authUser._id,
            isAdmin: false,
          });
        },
        onUpdate: async (ctx, authUser, prevAuthUser) => {
          if (authUser.email !== prevAuthUser.email) {
            const user = await ctx.db
              .query("user")
              .withIndex("by_authId", (q) => q.eq("authId", authUser._id))
              .unique();
            if (!user) {
              throw new ConvexError("User not found");
            }
            await ctx.db.patch(user._id, {
              email: authUser.email,
            });
          }
        },
        onDelete: async (ctx, authUser) => {
          const user = await ctx.db
            .query("user")
            .withIndex("by_authId", (q) => q.eq("authId", authUser._id))
            .unique();
          if (!user) {
            throw new ConvexError("User not found");
          }
          await ctx.db.delete(user._id);
        },
      },
    },
  },
);

export const createAuthOptions = (ctx: GenericCtx<DataModel>) => {
  return {
    appName: "Studentkjøkkenet",
    baseURL: process.env.SITE_URL,
    secret: process.env.BETTER_AUTH_SECRET,
    database: authComponent.adapter(ctx),
    emailAndPassword: {
      enabled: true,
      requireEmailVerification: false,
    },
    user: {
        changeEmail: {
        enabled: true,
        updateEmailWithoutVerification: true,
        }
    },
    
    plugins: [convex({ authConfig })],
  } satisfies BetterAuthOptions;
};

export const options = createAuthOptions({} as GenericCtx<DataModel>);

export const createAuth = (ctx: GenericCtx<DataModel>) => {
  return betterAuth(createAuthOptions(ctx));
};

export const { onCreate, onUpdate, onDelete } = authComponent.triggersApi();
