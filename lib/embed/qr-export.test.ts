import { describe, expect, it } from "vitest";
import { qrExportMethodsFromContent } from "@/lib/embed/qr-export";
import type { PageContent } from "@/lib/types";

function basePage(overrides: Partial<PageContent> = {}): PageContent {
  return {
    slug: "demo",
    title: "Demo",
    intro: "",
    links: [],
    accentColor: "blue",
    lightningAddress: "",
    bolt12Offer: null,
    bolt12Bip353Address: null,
    silentPaymentAddress: null,
    bip47Paynym: null,
    bip47PaymentCode: null,
    showPaymentMethodDetails: true,
    ...overrides,
  };
}

describe("qrExportMethodsFromContent", () => {
  it("returns only configured payment methods", () => {
    expect(qrExportMethodsFromContent(basePage())).toEqual([]);

    const methods = qrExportMethodsFromContent(
      basePage({
        lightningAddress: "me@example.com",
        silentPaymentAddress: "sp1qqexample",
      })
    );
    expect(methods.map((method) => method.id)).toEqual(["lightning", "silent"]);
  });

  it("encodes Lightning Address in the QR and copy field", () => {
    const [method] = qrExportMethodsFromContent(
      basePage({ lightningAddress: "tips@example.com" })
    );
    expect(method.qrValue).toBe("tips@example.com");
    expect(method.fields).toEqual([
      { id: "lightning-address", label: "Lightning Address", value: "tips@example.com" },
    ]);
  });

  it("encodes BOLT 12 Offer in the QR, never the human-readable address", () => {
    const [method] = qrExportMethodsFromContent(
      basePage({
        bolt12Offer: "lno1qgsyxjtl6luzd9t3pr62xr7eumpqfz2gawnccd48pe3e434wau6eu6ca7f8an",
        bolt12Bip353Address: "user@domain.tld",
      })
    );
    expect(method.title).toBe("Human Readable Address & BOLT 12 Offer");
    expect(method.qrValue).toBe(
      "lno1qgsyxjtl6luzd9t3pr62xr7eumpqfz2gawnccd48pe3e434wau6eu6ca7f8an"
    );
    expect(method.qrValue.startsWith("lno1")).toBe(true);
    expect(method.qrValue).not.toContain("@");
    expect(method.fields).toEqual([
      {
        id: "bolt12-bip353",
        label: "Human Readable Address",
        value: "₿user@domain.tld",
      },
      {
        id: "bolt12-offer",
        label: "BOLT 12 Offer",
        value: "lno1qgsyxjtl6luzd9t3pr62xr7eumpqfz2gawnccd48pe3e434wau6eu6ca7f8an",
      },
    ]);
  });

  it("does not create a BOLT 12 card from a human-readable address alone", () => {
    expect(
      qrExportMethodsFromContent(
        basePage({
          bolt12Offer: null,
          bolt12Bip353Address: "user@domain.tld",
        })
      )
    ).toEqual([]);
  });

  it("encodes BIP47 payment code in the QR, never the PayNym", () => {
    const [method] = qrExportMethodsFromContent(
      basePage({
        bip47Paynym: "+alice",
        bip47PaymentCode:
          "PM8TJS2JxQ5ztXUpBBRnpTbcUXbUHy2T1abfrb3KkAAtMEGSbysQfN7qxQthDw4YaZg7dJCVZQHuGXwvXWxrgcRyqSLz4eL2XH8sKkPLdh5aV1",
      })
    );
    expect(method.title).toBe("PayNym & Payment Code");
    expect(method.qrValue.startsWith("PM8T")).toBe(true);
    expect(method.qrValue).not.toBe("+alice");
    expect(method.fields.map((field) => field.label)).toEqual([
      "PayNym",
      "BIP47 Payment Code",
    ]);
  });

  it("does not create a BIP47 card from a PayNym alone", () => {
    expect(
      qrExportMethodsFromContent(
        basePage({
          bip47Paynym: "+alice",
          bip47PaymentCode: null,
        })
      )
    ).toEqual([]);
  });

  it("includes Silent Payment Address as QR and copy field", () => {
    const [method] = qrExportMethodsFromContent(
      basePage({
        silentPaymentAddress:
          "sp1qqgste7k9hx0qhm4z8vdals7l0wjrdszdhtwtmsc8srnlkw0v3ya3qj0ezg",
      })
    );
    expect(method.title).toBe("Silent Payments");
    expect(method.qrValue.startsWith("sp1")).toBe(true);
    expect(method.fields[0]?.label).toBe("Silent Payment Address");
  });
});
