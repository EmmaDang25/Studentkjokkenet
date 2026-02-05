"use client";

import { AuthModal } from "@/components/auth-modal";
import { api } from "@/convex/_generated/api";
import { useQuery } from "convex/react";
import { ReactNode } from "react";

export default function AppLayout({ children }: { children: ReactNode }) {
  const user = useQuery(api.users.getCurrentUser);

  if (user === undefined) {
    return null;
  }

  if (user === null) {
    return <AuthModal />;
  }

  return <>{children}</>;
}
