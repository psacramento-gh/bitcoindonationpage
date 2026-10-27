import { formatBip353Display } from "@/lib/bip353";
import type { EmbedPaymentMethodId } from "@/lib/embed/types";
import type { PageContent } from "@/lib/types";

export type QrExportField = {
  id: string;
  label: string;
  value: string;
};

export type QrExportMethod = {
  id: EmbedPaymentMethodId;
  /** Section title shown on the export card. */
  title: string;
  /**
   * Payload encoded in the QR. Always the underlying payment information —
   * never a human-readable identifier alone when a payment payload exists.
   * Null only when no scannable payload is available (cards without a QR are
   * not produced by {@link qrExportMethodsFromContent}).
   */
  qrValue: string;
  /** Filename stem for PNG/SVG downloads (no extension). */
  downloadBaseName: string;
  fields: QrExportField[];
};

/**
 * Build per-method QR export cards for enabled payment methods.
 *
 * QR encoding rules:
 * - Lightning Address → address
 * - BOLT 12 → offer only (never BIP353 / human-readable address)
 * - Silent Payments → silent payment address
 * - BIP47 → payment code only (never PayNym)
 */
export function qrExportMethodsFromContent(page: PageContent): QrExportMethod[] {
  const methods: QrExportMethod[] = [];

  const lightning = page.lightningAddress.trim();
  if (lightning) {
    methods.push({
      id: "lightning",
      title: "Lightning Address",
      qrValue: lightning,
      downloadBaseName: "lightning-address-qr",
      fields: [{ id: "lightning-address", label: "Lightning Address", value: lightning }],
    });
  }

  const bolt12Offer = page.bolt12Offer?.trim() ?? "";
  if (bolt12Offer) {
    const bip353 = page.bolt12Bip353Address?.trim() ?? "";
    if (bip353) {
      methods.push({
        id: "bolt12",
        title: "Human Readable Address & BOLT 12 Offer",
        qrValue: bolt12Offer,
        downloadBaseName: "bolt12-offer-qr",
        fields: [
          {
            id: "bolt12-bip353",
            label: "Human Readable Address",
            value: formatBip353Display(bip353),
          },
          {
            id: "bolt12-offer",
            label: "BOLT 12 Offer",
            value: bolt12Offer,
          },
        ],
      });
    } else {
      methods.push({
        id: "bolt12",
        title: "BOLT 12 Offer",
        qrValue: bolt12Offer,
        downloadBaseName: "bolt12-offer-qr",
        fields: [{ id: "bolt12-offer", label: "BOLT 12 Offer", value: bolt12Offer }],
      });
    }
  }

  const silent = page.silentPaymentAddress?.trim() ?? "";
  if (silent) {
    methods.push({
      id: "silent",
      title: "Silent Payments",
      qrValue: silent,
      downloadBaseName: "silent-payments-qr",
      fields: [
        {
          id: "silent-address",
          label: "Silent Payment Address",
          value: silent,
        },
      ],
    });
  }

  const paymentCode = page.bip47PaymentCode?.trim() ?? "";
  if (paymentCode) {
    const paynym = page.bip47Paynym?.trim() ?? "";
    if (paynym) {
      methods.push({
        id: "bip47",
        title: "PayNym & Payment Code",
        qrValue: paymentCode,
        downloadBaseName: "bip47-payment-code-qr",
        fields: [
          { id: "bip47-paynym", label: "PayNym", value: paynym },
          {
            id: "bip47-payment-code",
            label: "BIP47 Payment Code",
            value: paymentCode,
          },
        ],
      });
    } else {
      methods.push({
        id: "bip47",
        title: "BIP47 Payment Code",
        qrValue: paymentCode,
        downloadBaseName: "bip47-payment-code-qr",
        fields: [
          {
            id: "bip47-payment-code",
            label: "BIP47 Payment Code",
            value: paymentCode,
          },
        ],
      });
    }
  }

  return methods;
}
