"use client";

import { useState } from "react";

/**
 * Circular PayNym directory avatar. Hidden if the image fails to load so a
 * missing directory asset never leaves a broken-image icon in the payment card.
 */
export function PaynymAvatar({
  src,
  alt,
  size = 64,
}: {
  src: string;
  alt: string;
  size?: number;
}) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) return null;

  return (
    <img
      src={src}
      alt={alt}
      width={size}
      height={size}
      decoding="async"
      referrerPolicy="no-referrer"
      className="shrink-0 rounded-full border border-border bg-muted object-cover"
      style={{ width: size, height: size }}
      onError={() => setFailed(true)}
    />
  );
}
