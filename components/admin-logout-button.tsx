"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";

export function AdminLogoutButton() {
  const router = useRouter();
  const [isNavigating, startTransition] = useTransition();
  const [pending, setPending] = useState(false);

  async function logout() {
    setPending(true);
    try {
      await fetch("/api/admin/logout", { method: "POST" });
      startTransition(() => {
        router.push("/admin/login");
        router.refresh();
      });
    } finally {
      setPending(false);
    }
  }

  return (
    <Button type="button" variant="outline" onClick={logout} disabled={pending || isNavigating}>
      {pending || isNavigating ? "Signing out…" : "Sign out"}
    </Button>
  );
}
