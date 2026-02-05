import { createClient, GenericCtx } from "@convex-dev/better-auth";
import { DataModel } from "../_generated/dataModel";
import schema from "@/convex/betterAuth/schema";
import { components } from "../_generated/api";
import { betterAuth, BetterAuthOptions } from "better-auth";
import { convex } from "@convex-dev/better-auth/plugins";
import authConfig from "@/convex/auth.config";

export const authComponent = createClient<DataModel, typeof schema>(
  components.betterAuth,
  {
    local: { schema },
    verbose: false,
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
    plugins: [convex({ authConfig })],
  } satisfies BetterAuthOptions;
};

export const options = createAuthOptions({} as GenericCtx<DataModel>);

export const createAuth = (ctx: GenericCtx<DataModel>) => {
  return betterAuth(createAuthOptions(ctx));
};
