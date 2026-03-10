import { mutation, query } from "./_generated/server";
import * as Users from "@/convex/model/users";
import {v} from "convex/values"; 

export const getCurrentUser = query({
  args: {},
  handler: (ctx) => {
    return Users.getCurrentUser(ctx);
  },
});

export const getUserInformation =  query ({
  args: {},
  handler: ctx => {
    return Users.getUserInformation(ctx);
  }
})


export const editUserInformation = mutation ({
  args: {
    username: v.string(),
    email: v.string(),
  },
  handler: async (ctx, args) => {
    return await Users.editUserInformation(ctx, args.username,args.email); 
  }
}); 

