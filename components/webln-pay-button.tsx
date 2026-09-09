"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  canPayLightningAddressWithWebLn,
  isWebLnUserCancellation,
  payLightningAddressWithWebLn,
} from "@/lib/webln";

export function WebLnPayButton({ lightningAddress }: { lightningAddress: string }) {
  const [available, setAvailable] = useState(false);
  const [paying, setPaying] = useState(false);

  useEffect(() => {
    let stopped = false;
    const update = () => {
      if (!stopped) setAvailable(canPayLightningAddressWithWebLn(window.webln));
    };
    update();
    window.addEventListener("focus", update);
    const interval = window.setInterval(update, 400);
    const timeout = window.setTimeout(() => window.clearInterval(interval), 4000);
    return () => {
      stopped = true;
      window.removeEventListener("focus", update);
      window.clearInterval(interval);
      window.clearTimeout(timeout);
    };
  }, []);

  async function onPay() {
    setPaying(true);
    try {
      await payLightningAddressWithWebLn(lightningAddress);
      toast.message("Opened your browser wallet");
    } catch (error) {
      if (isWebLnUserCancellation(error)) {
        toast.message("Payment cancelled");
      } else {
        toast.error(
          error instanceof Error ? error.message : "The wallet could not complete the request."
        );
      }
    } finally {
      setPaying(false);
    }
  }

  if (!available) return null;

  return (
    <Button
      type="button"
      className="h-11 min-w-24"
      onClick={onPay}
      disabled={paying}
      aria-busy={paying}
    >
      {paying ? "Opening wallet…" : "Pay with browser wallet"}
    </Button>
  );
}
