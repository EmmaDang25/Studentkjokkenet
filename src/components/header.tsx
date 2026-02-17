import Link from "next/link";
import { Button } from "./ui/button";
import { UserButton } from "./user-button";
import { PlusIcon, SearchIcon } from "lucide-react";

export function Header() {
  return (
    <header className="border-b">
      <div className="container mx-auto flex h-14 items-center justify-between px-4">
        <h1 className="text-2xl font-medium text-gray-900">
          <Link href="/">
            Student<span className="text-primary">kjøkkenet</span>
          </Link>
        </h1>
        <nav className="flex items-center gap-1.5">
          <Button variant="ghost" asChild size="sm">
            <Link href="/oppskrifter" className="flex items-center gap-1">
              <span>Søk</span>
              <SearchIcon className="h-4 w-4" />
            </Link>
          </Button>
          <Button variant="ghost" asChild size="sm">
            <Link href="/opprett" className="flex items-center gap-1">
              <span>Ny oppskrift</span>
              <PlusIcon className="h-4 w-4" />
            </Link>
          </Button>
          <Button variant="ghost" asChild size="sm">
            <Link href="/oppskrifter" className="flex items-center gap-1">
              <span>Nyeste oppskrifter</span>
              <PlusIcon className="h-4 w-4" />
            </Link>
          </Button>
          <UserButton />
        </nav>
      </div>
    </header>
  );
}
