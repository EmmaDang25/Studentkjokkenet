"use client";

import { api } from "@/convex/_generated/api";
import { useQuery } from "convex/react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { Button } from "./ui/button";
import { Avatar, AvatarFallback } from "./ui/avatar";
import { authClient } from "@/lib/auth-client";
import Link from "next/link";
import { LogOutIcon, UserIcon } from "lucide-react";

export function UserButton() {
  const user = useQuery(api.users.getCurrentUser);

  const logout = async () => {
    await authClient.signOut();
  };

  if (user === undefined) {
    return (
      <Button variant="ghost" size="icon" className="rounded-full" disabled>
        <Avatar />
      </Button>
    );
  }

  if (user === null) {
    return;
  }

  const initials =
    user.name
      ?.split(" ")
      .map((name) => name[0])
      .slice(0, 2)
      .join("")
      .toUpperCase() ?? "?";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="rounded-full">
          <Avatar>
            <AvatarFallback>{initials}</AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-32">
        <div className="border-b px-4 py-2">
          <p className="text-sm font-medium">{user.name}</p>
          <p className="text-muted-foreground truncate text-xs">{user.email}</p>
        </div>
        <DropdownMenuGroup>
          <DropdownMenuItem asChild>
            <Link href="/profil" className="flex items-center gap-2">
              <UserIcon className="h-4 w-4" /> Profil
            </Link>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            variant="destructive"
            onClick={logout}
            className="flex items-center gap-2"
          >
            <LogOutIcon className="h-4 w-4" /> Logg ut
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
