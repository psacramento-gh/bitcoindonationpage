/**
 * Initial iframe height for the compact /embed layout.
 * One payment method, with nothing else selected, lands near the content
 * height instead of the old 520px frame. Extra methods and optional sections
 * add height. The embed document can still scroll if the saved page grows later.
 */
export function embedFrameHeightPx(input: {
  methodCount: number;
  includeAvatar: boolean;
  includeTitle: boolean;
  descriptionLength: number;
  linkCount: number;
  includeViewFullPage: boolean;
}): number {
  const methods = Math.max(0, input.methodCount);
  // Base covers the embed page padding and privacy line.
  // One compact payment card is about 328px. Narrow frames wrap the action
  // row, so the total is a little taller than a wide frame; the extra space
  // on a wide frame is smaller than the old 520px minimum.
  let height = 128;
  if (input.includeAvatar) height += 48;
  if (input.includeTitle) height += 44;
  if (input.descriptionLength > 0) {
    const lines = Math.min(10, Math.max(1, Math.ceil(input.descriptionLength / 42)));
    height += 16 + lines * 24;
  }
  if (input.linkCount > 0) {
    height += 56 + input.linkCount * 56;
  }
  if (input.includeViewFullPage) height += 40;
  if (methods > 0) {
    height += methods * 328;
  }
  return height;
}
