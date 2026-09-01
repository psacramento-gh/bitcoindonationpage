"use client";

import { hallmarkSVG, hallmarkWords } from "hallmarks";

export function HallmarkMark({
  identity,
  size = 32,
}: {
  identity: string;
  size?: number;
}) {
  const words = hallmarkWords(identity).join(" ");
  const svg = hallmarkSVG(identity, { style: "standard" });
  const height = Math.round(size * 1.32);
  return (
    <span
      role="img"
      aria-label={`Page hallmark: ${words}`}
      title={words}
      className="inline-flex overflow-hidden rounded-md"
      style={{ width: size, height }}
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}
