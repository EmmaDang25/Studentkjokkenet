import { query } from "./_generated/server";
import * as Users from "@/convex/model/users";

export const getCurrentUser = query({
  args: {},
  handler: (ctx) => {
    return Users.getCurrentUser(ctx);
  },
});
