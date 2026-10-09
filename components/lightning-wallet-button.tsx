"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { getWebLnProvider } from "@/lib/webln";
import {
  handoffLightningPayment,
  walletStatusMessage,
  type WalletHandoffResult,
} from "@/lib/wallet-handoff";

export function LightningWalletButton({ lightningAddress }: { lightningAddress: string }) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const busy = useRef(false);
  const [paying, setPaying] = useState(false);
  const [status, setStatus] = useState<WalletHandoffResult["status"] | "opening" | null>(null);

  async function onPay() {
    if (busy.current) return;
    busy.current = true;
    setPaying(true);
    setStatus("opening");
    let restoreFocus = false;
    try {
      const result = await handoffLightningPayment(lightningAddress, getWebLnProvider());
      setStatus(result.status);
      restoreFocus = result.status !== "opened";
    } catch {
      setStatus("unavailable");
      restoreFocus = true;
    } finally {
      busy.current = false;
      setPaying(false);
    }
    if (restoreFocus) buttonRef.current?.focus();
  }

  const message = status && status !== "opening" ? walletStatusMessage(status) : null;
  const visible = status !== null;

  return (
    <>
      <Button
        ref={buttonRef}
        type="button"
        variant="outline"
        className="h-11 min-w-24 focus-visible:outline-offset-2 focus-visible:[outline:2px_solid_var(--foreground)]"
        onClick={onPay}
        aria-busy={paying}
        aria-disabled={paying}
        aria-label="Pay with Lightning wallet"
      >
        Pay with wallet
      </Button>
      <p
        className={
          visible
            ? "w-full basis-full text-sm leading-5 text-muted-foreground"
            : "sr-only"
        }
        role="status"
        aria-live="polite"
      >
        {status === "opening" ? "Opening wallet…" : null}
        {message ? <span className="block">{message}</span> : null}
      </p>
    </>
  );
}
