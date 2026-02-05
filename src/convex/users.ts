import { v } from "convex/values";
import { mutation } from "./_generated/server";
import * as Users from "@/convex/model/users";

export const login = mutation({
  args: {
    username: v.string(),
  },
  handler: (ctx, { username }) => {
    return Users.login(ctx, username);
  },
});
