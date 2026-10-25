import { copyText } from "../../lib/clipboard";
import { PAYMENT_INFO_DISCLAIMER, PRIVACY_DISCLAIMER } from "../../lib/constants";
import { decodeEmbedSnapshot } from "../../lib/embed/encode";
import type {
  EmbedPaymentMethod,
  EmbedSnapshot,
} from "../../lib/embed/types";
import { EMBED_ELEMENT_NAME } from "../../lib/embed/version";
import {
  formatLifecycleDate,
  paymentConfirmationDisclaimer,
} from "../../lib/page-lifecycle";
import {
  PAYMENT_METHODS,
  recommendedVideoHref,
  type PaymentMethodCopy,
} from "../../lib/payment-methods";
import {
  DEFAULT_PAYNYM_API_BASE,
  paynymAvatarUrl,
  paynymProfileUrl,
} from "../../lib/paynym";
import { handoffLightningPayment, walletStatusMessage } from "../../lib/wallet-handoff";
import { getWebLnProvider } from "../../lib/webln";
import { qrSvg } from "./qr";
import { EMBED_STYLES } from "./styles";
import { truncateMiddle } from "./truncate";

function isSnapshotExpired(snapshot: EmbedSnapshot, now = Date.now()): boolean {
  if (!snapshot.confirmationDueAt) return false;
  const due = Date.parse(snapshot.confirmationDueAt);
  if (!Number.isFinite(due)) return false;
  return due <= now;
}

function confirmationDisclaimerText(snapshot: EmbedSnapshot): string {
  if (!snapshot.paymentDetailsConfirmedAt) {
    return paymentConfirmationDisclaimer(null);
  }
  const confirmed = new Date(snapshot.paymentDetailsConfirmedAt);
  if (Number.isNaN(confirmed.getTime())) {
    return paymentConfirmationDisclaimer(null);
  }
  return paymentConfirmationDisclaimer(confirmed);
}

const COLLAPSED_CHARS = 28;
/** Match the donation page `md` breakpoint — always show full values at this width and up. */
const DESKTOP_MQ = "(min-width: 768px)";

function isDesktopViewport(): boolean {
  return typeof window !== "undefined" && window.matchMedia(DESKTOP_MQ).matches;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function paynymAvatarElement(
  src: string,
  alt: string,
  href?: string | null,
  size = 40
): HTMLElement {
  const avatar = document.createElement("img");
  avatar.className = "bdp-paynym-avatar";
  // Set before src so the request never sends the embedding page as Referer.
  avatar.referrerPolicy = "no-referrer";
  avatar.alt = alt;
  avatar.width = size;
  avatar.height = size;
  avatar.decoding = "async";
  avatar.src = src;

  if (!href) {
    avatar.addEventListener("error", () => avatar.remove());
    return avatar;
  }

  const link = document.createElement("a");
  link.className = "bdp-paynym-avatar-link";
  link.href = href;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.append(avatar);
  avatar.addEventListener("error", () => link.remove());
  return link;
}

function linkDomain(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

function methodCopy(id: EmbedPaymentMethod["id"]): PaymentMethodCopy {
  return PAYMENT_METHODS[id];
}

function ratingDots(value: number): string {
  const filled = "●".repeat(value);
  const empty = "○".repeat(Math.max(0, 4 - value));
  return `${filled}${empty}`;
}

export class BitcoinDonationPageElement extends HTMLElement {
  #shadow: ShadowRoot;
  #snapshot: EmbedSnapshot | null = null;
  #selected = new Map<string, "primary" | "raw">();
  #expanded = new Set<string>();
  #walletStatus = new Map<string, string>();
  #walletBusy = new Set<string>();
  #desktopMq: MediaQueryList | null = null;
  #onDesktopChange = () => {
    this.#render();
  };

  constructor() {
    super();
    this.#shadow = this.attachShadow({ mode: "open" });
  }

  static get observedAttributes() {
    return ["data"];
  }

  connectedCallback() {
    this.#desktopMq = window.matchMedia(DESKTOP_MQ);
    this.#desktopMq.addEventListener("change", this.#onDesktopChange);
    this.#readData();
    this.#render();
  }

  disconnectedCallback() {
    this.#desktopMq?.removeEventListener("change", this.#onDesktopChange);
    this.#desktopMq = null;
  }

  attributeChangedCallback(name: string) {
    if (name === "data") {
      this.#readData();
      this.#render();
    }
  }

  #readData() {
    const raw = this.getAttribute("data");
    if (!raw) {
      this.#snapshot = null;
      return;
    }
    try {
      this.#snapshot = decodeEmbedSnapshot(raw);
    } catch {
      this.#snapshot = null;
    }
  }

  #render() {
    const snapshot = this.#snapshot;
    this.#shadow.innerHTML = "";
    const style = document.createElement("style");
    style.textContent = EMBED_STYLES;
    this.#shadow.append(style);

    const root = document.createElement("div");
    root.className = "bdp-root";
    root.setAttribute("part", "root");

    if (!snapshot) {
      root.innerHTML = `<p class="bdp-empty">Unable to load donation embed.</p>`;
      this.#shadow.append(root);
      return;
    }

    if (isSnapshotExpired(snapshot)) {
      const unavailable = document.createElement("div");
      unavailable.className = "bdp-header";
      const title = document.createElement("h2");
      title.className = "bdp-title";
      title.textContent = "Payment information unavailable";
      const body = document.createElement("p");
      body.className = "bdp-description";
      body.textContent =
        "The creator has not confirmed their payment details within the required 12-month period. This embed no longer displays payment identifiers.";
      unavailable.append(title, body);
      root.append(unavailable);

      const confirmation = document.createElement("p");
      confirmation.className = "bdp-disclaimer";
      confirmation.textContent = confirmationDisclaimerText(snapshot);
      root.append(confirmation);

      if (snapshot.confirmationDueAt) {
        const due = new Date(snapshot.confirmationDueAt);
        if (!Number.isNaN(due.getTime())) {
          const dueLine = document.createElement("p");
          dueLine.className = "bdp-disclaimer";
          dueLine.textContent = `Confirmation was required by ${formatLifecycleDate(due)}.`;
          root.append(dueLine);
        }
      }

      this.#shadow.append(root);
      return;
    }

    if (snapshot.title || snapshot.description) {
      const header = document.createElement("header");
      header.className = "bdp-header";
      if (snapshot.title) {
        const title = document.createElement("h2");
        title.className = "bdp-title";
        title.textContent = snapshot.title;
        header.append(title);
      }
      if (snapshot.description) {
        const description = document.createElement("p");
        description.className = "bdp-description";
        description.textContent = snapshot.description;
        header.append(description);
      }
      root.append(header);
    }

    if (snapshot.links && snapshot.links.length > 0) {
      const section = document.createElement("section");
      section.innerHTML = `<h3 class="bdp-section-title">Find me elsewhere</h3>`;
      const list = document.createElement("ul");
      list.className = "bdp-links";
      for (const link of snapshot.links) {
        const item = document.createElement("li");
        item.innerHTML = `<a href="${escapeHtml(link.url)}" target="_blank" rel="noopener noreferrer"><span class="bdp-link-label">${escapeHtml(link.label)}</span><span class="bdp-link-domain">${escapeHtml(linkDomain(link.url))}</span></a>`;
        list.append(item);
      }
      section.append(list);
      root.append(section);
    }

    if (snapshot.methods.length === 0) {
      root.innerHTML += `<p class="bdp-empty">No payment methods in this embed.</p>`;
    } else {
      const section = document.createElement("section");
      section.innerHTML = `<h3 class="bdp-section-title">Payment methods</h3>`;
      const methods = document.createElement("div");
      methods.className = "bdp-methods";
      snapshot.methods.forEach((method, index) => {
        methods.append(this.#renderMethod(method, index));
      });
      section.append(methods);
      root.append(section);
    }

    const disclaimer = document.createElement("p");
    disclaimer.className = "bdp-disclaimer";
    disclaimer.textContent = PRIVACY_DISCLAIMER;
    root.append(disclaimer);

    const paymentDisclaimer = document.createElement("p");
    paymentDisclaimer.className = "bdp-disclaimer";
    paymentDisclaimer.textContent = PAYMENT_INFO_DISCLAIMER;
    root.append(paymentDisclaimer);

    const confirmation = document.createElement("p");
    confirmation.className = "bdp-disclaimer";
    confirmation.textContent = confirmationDisclaimerText(snapshot);
    root.append(confirmation);

    if (snapshot.viewFullPageUrl) {
      const full = document.createElement("p");
      full.className = "bdp-full-page";
      full.innerHTML = `<a href="${escapeHtml(snapshot.viewFullPageUrl)}" target="_blank" rel="noopener noreferrer">View full donation page</a>`;
      root.append(full);
    }

    this.#shadow.append(root);
  }

  #renderMethod(method: EmbedPaymentMethod, index: number): HTMLElement {
    const copy = methodCopy(method.id);
    const key = `${method.id}-${index}`;
    const showRaw = Boolean(method.rawOffer);
    const bip47Dual = method.id === "bip47" && showRaw;
    const selected = this.#selected.get(key) ?? "primary";
    const value =
      showRaw && selected === "raw" && method.rawOffer
        ? method.rawOffer
        : method.value;
    const qrValue = bip47Dual && method.rawOffer ? method.rawOffer : value;
    const desktop = isDesktopViewport();
    const expanded = desktop || this.#expanded.has(key);
    const displayValue = expanded
      ? value
      : truncateMiddle(value, COLLAPSED_CHARS);
    const truncated = displayValue !== value;

    const card = document.createElement("article");
    card.className = "bdp-card";

    const title = document.createElement("h4");
    title.className = "bdp-card-title";
    title.textContent = copy.name;
    card.append(title);

    const badges = document.createElement("div");
    badges.className = "bdp-badges";
    badges.innerHTML = `<span class="bdp-badge">${escapeHtml(copy.network)}</span>${copy.recommended ? `<span class="bdp-badge">Recommended</span>` : ""}`;
    card.append(badges);

    const appendTabs = (parent: HTMLElement) => {
      if (!showRaw) return;
      const tabs = document.createElement("div");
      tabs.className = "bdp-tabs";
      tabs.setAttribute("role", "tablist");
      const primary = document.createElement("button");
      primary.type = "button";
      primary.className = "bdp-tab";
      primary.setAttribute("role", "tab");
      primary.setAttribute("aria-selected", String(selected === "primary"));
      primary.textContent = bip47Dual ? "PayNym" : "Human Readable Address";
      primary.addEventListener("click", () => {
        this.#selected.set(key, "primary");
        this.#expanded.delete(key);
        this.#render();
      });
      const raw = document.createElement("button");
      raw.type = "button";
      raw.className = "bdp-tab";
      raw.setAttribute("role", "tab");
      raw.setAttribute("aria-selected", String(selected === "raw"));
      raw.textContent = bip47Dual ? "Raw payment code" : "Raw BOLT12 offer";
      raw.addEventListener("click", () => {
        this.#selected.set(key, "raw");
        this.#expanded.delete(key);
        this.#render();
      });
      tabs.append(primary, raw);
      parent.append(tabs);
    };

    // BOLT12: tabs above the panel; QR follows the selected tab.
    // BIP47 dual: tabs above; QR always shows the payment code.
    if (showRaw) {
      appendTabs(card);
    }

    const output = document.createElement("div");
    output.className = "bdp-output";

    const qr = document.createElement("div");
    qr.className = "bdp-qr";
    qr.setAttribute("aria-hidden", "true");
    qr.innerHTML = qrSvg(qrValue);

    const valueEl = document.createElement("p");
    valueEl.className = `bdp-value${expanded ? "" : " is-collapsed"}`;
    valueEl.textContent = displayValue;
    valueEl.title = value;

    let expandToggle: HTMLButtonElement | null = null;
    // Desktop always shows the full value; toggle is mobile-only.
    if (!desktop && (truncated || this.#expanded.has(key))) {
      expandToggle = document.createElement("button");
      expandToggle.type = "button";
      expandToggle.className = "bdp-expand-toggle";
      expandToggle.setAttribute("aria-expanded", String(expanded));
      const toggleLabel = document.createElement("span");
      toggleLabel.textContent = expanded ? "Show less" : "Show full";
      const chevron = document.createElement("span");
      chevron.className = `bdp-expand-chevron${expanded ? " is-up" : ""}`;
      chevron.setAttribute("aria-hidden", "true");
      chevron.textContent = "▾";
      expandToggle.append(toggleLabel, chevron);
      expandToggle.addEventListener("click", () => {
        if (this.#expanded.has(key)) this.#expanded.delete(key);
        else this.#expanded.add(key);
        this.#render();
      });
    }

    const wrapValueStack = (valueNode: HTMLElement) => {
      const stack = document.createElement("div");
      stack.className = "bdp-value-stack";
      stack.append(valueNode);
      if (expandToggle) stack.append(expandToggle);
      return stack;
    };

    const actions = document.createElement("div");
    actions.className = "bdp-actions";

    const copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = "bdp-btn";
    copyBtn.textContent = "Copy";
    copyBtn.addEventListener("click", async () => {
      const ok = await copyText(value);
      if (!ok) return;
      copyBtn.textContent = "Copied";
      window.setTimeout(() => {
        copyBtn.textContent = "Copy";
      }, 1500);
    });
    actions.append(copyBtn);

    if (method.id === "lightning") {
      const pay = document.createElement("button");
      pay.type = "button";
      pay.className = "bdp-btn";
      pay.textContent = "Pay with wallet";
      pay.setAttribute("aria-label", "Pay with Lightning wallet");
      const busy = this.#walletBusy.has(key);
      pay.disabled = busy;
      pay.addEventListener("click", async () => {
        if (this.#walletBusy.has(key)) return;
        this.#walletBusy.add(key);
        this.#walletStatus.set(key, "Opening wallet…");
        this.#render();
        try {
          const result = await handoffLightningPayment(
            method.value,
            getWebLnProvider()
          );
          this.#walletStatus.set(key, walletStatusMessage(result.status));
        } catch {
          this.#walletStatus.set(key, walletStatusMessage("unconfirmed"));
        } finally {
          this.#walletBusy.delete(key);
          this.#render();
        }
      });
      actions.append(pay);
    }

    const status = this.#walletStatus.get(key);
    if (status) {
      const statusEl = document.createElement("p");
      statusEl.className = "bdp-status";
      statusEl.setAttribute("role", "status");
      statusEl.textContent = status;
      actions.append(statusEl);
    }

    if (bip47Dual) {
      // Two grid children mirror the React layout: QR+caption | tabs/value/actions.
      // Avoid appending caption/tabs as siblings of .bdp-qr (that breaks the
      // 2-column / qr grid-row span layout at >=28rem).
      const qrColumn = document.createElement("div");
      qrColumn.className = "bdp-qr-column";
      qrColumn.append(qr);
      const caption = document.createElement("p");
      caption.className = "bdp-status";
      caption.textContent = "QR uses BIP47 payment code";
      qrColumn.append(caption);

      const textColumn = document.createElement("div");
      textColumn.className = "bdp-text-column";
      if (selected === "primary" && method.rawOffer) {
        const avatarSrc = paynymAvatarUrl(method.rawOffer, DEFAULT_PAYNYM_API_BASE);
        const profileHref = paynymProfileUrl(method.value, DEFAULT_PAYNYM_API_BASE);
        if (avatarSrc) {
          const row = document.createElement("div");
          row.className = "bdp-paynym-row bdp-value-field";
          row.append(
            paynymAvatarElement(
              avatarSrc,
              `PayNym avatar for ${method.value}`,
              profileHref
            ),
            valueEl
          );
          textColumn.append(wrapValueStack(row), actions);
        } else {
          textColumn.append(wrapValueStack(valueEl), actions);
        }
      } else {
        textColumn.append(wrapValueStack(valueEl), actions);
      }

      output.append(qrColumn, textColumn);
    } else if (method.id === "bip47") {
      // Keep QR as a direct .bdp-output child so the 2-column grid still spans it.
      const textColumn = document.createElement("div");
      textColumn.className = "bdp-text-column";
      const avatarSrc = paynymAvatarUrl(method.value, DEFAULT_PAYNYM_API_BASE);
      const profileHref = paynymProfileUrl(method.value, DEFAULT_PAYNYM_API_BASE);
      if (avatarSrc) {
        const row = document.createElement("div");
        row.className = "bdp-paynym-row bdp-value-field";
        row.append(
          paynymAvatarElement(
            avatarSrc,
            "PayNym avatar for this BIP47 payment code",
            profileHref
          ),
          valueEl
        );
        textColumn.append(wrapValueStack(row), actions);
      } else {
        textColumn.append(wrapValueStack(valueEl), actions);
      }
      output.append(qr, textColumn);
    } else {
      output.append(qr, wrapValueStack(valueEl), actions);
    }
    card.append(output);

    const details = document.createElement("details");
    details.className = "bdp-details";
    details.innerHTML = `
      <summary>About this payment method</summary>
      <div class="bdp-facts">
        <div class="bdp-facts-grid">
          <div><span class="bdp-muted">Privacy</span> ${ratingDots(copy.privacy)}</div>
          <div><span class="bdp-muted">Compatibility</span> ${ratingDots(copy.compatibility)}</div>
          <div><span class="bdp-muted">Fees</span> ${escapeHtml(copy.fees)}</div>
          <div><span class="bdp-muted">Speed</span> ${escapeHtml(copy.speed)}</div>
        </div>
        <p><strong>Strengths:</strong> <span class="bdp-muted">${escapeHtml(copy.strengths)}</span></p>
        <p><strong>Limitations:</strong> <span class="bdp-muted">${escapeHtml(copy.limitations)}</span></p>
        <a class="bdp-video-rec" href="${escapeHtml(recommendedVideoHref(copy.recommendedVideo))}" target="_blank" rel="noopener noreferrer">
          <svg class="bdp-video-rec-icon" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false"><path fill="currentColor" d="M23.5 7.5a3.4 3.4 0 0 0-2.4-2.4C19.2 4.6 12 4.6 12 4.6s-7.2 0-9.1.5A3.4 3.4 0 0 0 .5 7.5 35.6 35.6 0 0 0 0 12a35.6 35.6 0 0 0 .5 4.5 3.4 3.4 0 0 0 2.4 2.4c1.9.5 9.1.5 9.1.5s7.2 0 9.1-.5a3.4 3.4 0 0 0 2.4-2.4A35.6 35.6 0 0 0 24 12a35.6 35.6 0 0 0-.5-4.5ZM9.75 15.5v-7l6.2 3.5-6.2 3.5Z"/></svg>
          <span class="bdp-video-rec-title">${escapeHtml(copy.recommendedVideo.title)}</span>
          <span class="bdp-muted bdp-video-rec-duration">${escapeHtml(copy.recommendedVideo.duration)}</span>
        </a>
      </div>
    `;
    card.append(details);

    return card;
  }
}

export function defineBitcoinDonationPage(tagName = EMBED_ELEMENT_NAME): void {
  if (typeof customElements === "undefined") return;
  // Same version already registered. A different version uses another tag,
  // so this return does not hide that version's implementation.
  if (customElements.get(tagName)) return;
  customElements.define(tagName, BitcoinDonationPageElement);
}
