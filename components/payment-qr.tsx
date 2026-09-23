"use client";

import { QRCodeSVG } from "qrcode.react";

export function PaymentQr({ value, label }: { value: string; label: string }) {
  return (
    <div className="flex w-full justify-center md:justify-start">
      <div className="relative aspect-square w-[min(280px,100%)] overflow-hidden rounded-lg bg-white ring-1 ring-black/10 md:w-full">
        <div className="absolute inset-0 p-3">
          <QRCodeSVG
            value={value}
            size={256}
            bgColor="#ffffff"
            fgColor="#000000"
            level="M"
            className="block h-full w-full"
            aria-hidden="true"
          />
        </div>
        <span className="sr-only">QR code for {label}</span>
      </div>
    </div>
  );
}
