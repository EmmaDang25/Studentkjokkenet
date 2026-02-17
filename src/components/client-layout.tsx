"use client";

import { api } from "@/convex/_generated/api";
import { Preloaded, usePreloadedQuery } from "convex/react";
import { AuthModal } from "./auth-modal";
import { ReactNode } from "react";
import { Header } from "./header";

type ClientLayoutProps = {
  preloadedUser: Preloaded<typeof api.users.getCurrentUser>;
  children: ReactNode;
};

export function ClientLayout({ preloadedUser, children }: ClientLayoutProps) {
  const user = usePreloadedQuery(preloadedUser);

  if (user === undefined) {
    return null;
  }

  if (user === null) {
    return <AuthModal />;
  }

  return (
    <div>
      <Header />
      <main className="container mx-auto px-4 pt-4">{children}</main>
    </div>
  );
}
