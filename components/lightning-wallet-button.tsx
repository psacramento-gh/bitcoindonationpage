"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { getWebLnProvider } from "@/lib/webln";
import { handoffLightningPayment, type WalletHandoffResult } from "@/lib/wallet-handoff";

const STATUS_COPY: Record<WalletHandoffResult["status"], { title: string; hint?: string }> = {
  opened: { title: "Payment opened in your wallet." },
  cancelled: { title: "Payment cancelled." },
  "wallet-error": { title: "Your wallet could not open this Lightning payment." },
  unavailable: {
    title: "Couldn't open a Lightning wallet.",
    hint: "Scan the QR code or copy the Lightning Address instead.",
  },
};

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
      if (restoreFocus) buttonRef.current?.focus();
    }
  }

  const message = status && status !== "opening" ? STATUS_COPY[status] : null;

  const visible = status !== null;

  return (
    <div>
      <Button
        ref={buttonRef}
        type="button"
        className="h-11 min-w-24 focus-visible:ring-4 focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:ring-foreground"
        onClick={onPay}
        aria-busy={paying}
        aria-disabled={paying}
        aria-label="Pay with Lightning wallet"
      >
        Pay with wallet
      </Button>
      <p
        className={
          visible ? "mt-2 max-w-sm text-sm leading-5 text-muted-foreground" : "sr-only"
        }
        role="status"
        aria-live="polite"
      >
        {status === "opening" ? "Opening wallet…" : null}
        {message ? <span className="block">{message.title}</span> : null}
        {message?.hint ? <span className="block">{message.hint}</span> : null}
      </p>
    </div>
  );
}
