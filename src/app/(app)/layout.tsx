import { ClientLayout } from "@/components/client-layout";
import { api } from "@/convex/_generated/api";
import { preloadAuthQuery } from "@/lib/auth-server";
import { ReactNode } from "react";

export default async function AppLayout({ children }: { children: ReactNode }) {
  const preloadedUser = await preloadAuthQuery(api.users.getCurrentUser);

  return <ClientLayout preloadedUser={preloadedUser}>{children}</ClientLayout>;
}
