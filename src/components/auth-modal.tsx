"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";
import { Button } from "./ui/button";
import { SignupForm } from "./signup-form";
import { LoginForm } from "./login-form";

export function AuthModal() {
  const [view, setView] = useState<"login" | "signup">("login");

  return (
    <Dialog open modal>
      <DialogContent className="sm:max-w-md [&>button]:hidden">
        <DialogHeader className="text-center">
          <DialogTitle className="text-2xl font-bold">
            {view === "login" ? "Velkommen tilbake" : "Opprett en konto"}
          </DialogTitle>
        </DialogHeader>

        {view === "login" ? <LoginForm /> : <SignupForm />}
        <DialogFooter className="text-muted-foreground items-center justify-center gap-1.5 text-sm">
          {view === "login" ? (
            <>
              <span>Har du ikke en konto?</span>
              <Button
                variant="link"
                className="text-foreground p-0 underline"
                onClick={() => setView("signup")}
              >
                Opprett konto
              </Button>
            </>
          ) : (
            <>
              <span>Har du allerede en konto?</span>
              <Button
                variant="link"
                className="text-foreground p-0 underline"
                onClick={() => setView("login")}
              >
                Logg inn
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
