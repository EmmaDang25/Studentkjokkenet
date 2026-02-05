"use client";

import { useUser } from "@/store/user";
import { ReactNode } from "react";
import { UsernameModal } from "./username-modal";

type ClientLayoutProps = {
  children: ReactNode;
};

export function ClientLayout({ children }: ClientLayoutProps) {
  const username = useUser((state) => state.username);

  return username === undefined ? <UsernameModal /> : children;
}
