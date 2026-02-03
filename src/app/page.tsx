"use client";

import { Button } from "@/components/ui/button";
import { PlusIcon } from "lucide-react";
import { useState } from "react";

export default function Home() {
  const [count, setCount] = useState(0);

  return (
    <div className="h-screen container mx-auto flex-col gap-4 flex items-center justify-center">
      <span>Count is {count}</span>
      <Button onClick={() => setCount((prevCount) => prevCount + 1)}>
        Increment <PlusIcon className="w-4 h-4" />
      </Button>
    </div>
  );
}
