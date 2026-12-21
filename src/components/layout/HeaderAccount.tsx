"use client";

import Link from "next/link";
import { useCurrentUser } from "@/components/auth/CurrentUserProvider";
import { Button } from "@/components/ui/button";
import { UserMenu } from "./UserMenu";

/**
 * Desktop header account slot: avatar menu when signed in, "Sign in"
 * otherwise. Renders a same-size placeholder while the session is being
 * resolved so signed-in users never see a "Sign in" flash and the header
 * doesn't shift.
 */
export function HeaderAccount() {
  const { user, status } = useCurrentUser();

  if (status === "loading") {
    return (
      <span
        aria-hidden
        className="block h-9 w-[78px] animate-pulse rounded-lg bg-muted/40"
      />
    );
  }

  if (user) return <UserMenu user={user} />;

  return (
    <Button
      variant="default"
      size="sm"
      asChild
      className="press h-9 rounded-lg bg-foreground px-4 text-[13px] font-medium text-background transition-colors duration-200 hover:bg-foreground/90"
    >
      <Link href="/signin">Sign in</Link>
    </Button>
  );
}
