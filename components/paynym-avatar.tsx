"use client";

import { useState } from "react";

/**
 * Circular PayNym directory avatar. Hidden if the image fails to load so a
 * missing directory asset never leaves a broken-image icon in the payment card.
 * When `href` is set, the avatar links to the directory profile.
 */
export function PaynymAvatar({
  src,
  alt,
  size = 64,
  href,
}: {
  src: string;
  alt: string;
  size?: number;
  href?: string | null;
}) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) return null;

  const image = (
    <img
      src={src}
      alt={alt}
      width={size}
      height={size}
      decoding="async"
      referrerPolicy="no-referrer"
      className="rounded-full border border-border bg-muted object-cover"
      style={{ width: size, height: size }}
      onError={() => setFailed(true)}
    />
  );

  if (!href) {
    return <span className="shrink-0">{image}</span>;
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="shrink-0 rounded-full outline-none transition-opacity hover:opacity-90 focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      {image}
    </a>
  );
}
