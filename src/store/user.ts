import { Id } from "@/convex/_generated/dataModel";
import { create } from "zustand";
import { persist } from "zustand/middleware";

type Store = {
  username?: string;
  userId?: Id<"users">;
  login: (username: string, userId: Id<"users">) => void;
};

export const useUser = create<Store>()(
  persist(
    (set) => ({
      username: undefined,
      userId: undefined,
      login: (username, userId) =>
        set(() => ({
          username,
          userId,
        })),
    }),
    {
      name: "studentkjøkkenet",
    },
  ),
);
