import { renderSVG } from "uqr";

export function qrSvg(value: string): string {
  return renderSVG(value, {
    ecc: "M",
    border: 1,
  });
}
