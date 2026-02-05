"use client";

import { useUser } from "@/store/user";

export default function Home() {
  const username = useUser((state) => state.username);

  return <div>Halla {username}</div>;
}
