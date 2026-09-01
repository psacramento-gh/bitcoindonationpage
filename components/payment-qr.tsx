"use client";

import { QRCodeSVG } from "qrcode.react";

export function PaymentQr({ value, label }: { value: string; label: string }) {
  return (
    <div className="w-full max-w-[220px] rounded-lg bg-white p-3 ring-1 ring-black/10">
      <QRCodeSVG
        value={value}
        size={196}
        bgColor="#ffffff"
        fgColor="#000000"
        level="M"
        className="h-auto w-full"
        aria-hidden="true"
      />
      <span className="sr-only">QR code for {label}</span>
    </div>
  );
}
