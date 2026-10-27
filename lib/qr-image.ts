/** Shared QR appearance for preview and exported files. */
export const QR_EXPORT = {
  /** Pixel size for PNG downloads / clipboard images. */
  pngSize: 512,
  /** Render size used by the on-screen SVG preview. */
  previewSize: 256,
  bgColor: "#ffffff",
  fgColor: "#000000",
  /** ECC level M — matches donation-page PaymentQr. */
  level: "M" as const,
  /** Quiet-zone modules around the code (`includeMargin` on qrcode.react). */
  includeMargin: true,
} as const;

/** Serialize a rendered SVG element into a standalone markup string. */
export function serializeQrSvgElement(svg: SVGSVGElement): string {
  const clone = svg.cloneNode(true) as SVGSVGElement;
  if (!clone.getAttribute("xmlns")) {
    clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  }
  // Ensure exported files declare an explicit size for scannability.
  if (!clone.getAttribute("width")) {
    clone.setAttribute("width", String(QR_EXPORT.pngSize));
  }
  if (!clone.getAttribute("height")) {
    clone.setAttribute("height", String(QR_EXPORT.pngSize));
  }
  return new XMLSerializer().serializeToString(clone);
}

/** Trigger a browser download for a Blob. */
export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.rel = "noopener";
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1_000);
}

export function svgMarkupToBlob(svg: string): Blob {
  return new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
}

/**
 * Rasterize an SVG string to a PNG blob at the given pixel size.
 * Runs entirely in the browser — no external QR service.
 */
export async function svgMarkupToPngBlob(
  svg: string,
  pixelSize = QR_EXPORT.pngSize
): Promise<Blob> {
  const svgBlob = svgMarkupToBlob(svg);
  const objectUrl = URL.createObjectURL(svgBlob);

  try {
    const image = await loadImage(objectUrl);
    const canvas = document.createElement("canvas");
    canvas.width = pixelSize;
    canvas.height = pixelSize;
    const context = canvas.getContext("2d");
    if (!context) {
      throw new Error("Unable to create canvas context for PNG export.");
    }
    context.fillStyle = QR_EXPORT.bgColor;
    context.fillRect(0, 0, pixelSize, pixelSize);
    context.drawImage(image, 0, 0, pixelSize, pixelSize);

    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob((result) => resolve(result), "image/png");
    });
    if (!blob) {
      throw new Error("Unable to encode PNG.");
    }
    return blob;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Unable to load QR image for export."));
    image.src = src;
  });
}
