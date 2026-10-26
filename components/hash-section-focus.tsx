"use client";

import { useEffect } from "react";

function decodeHashId(raw: string): string | null {
  const value = raw.replace(/^#/, "");
  if (!value) return null;
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

function focusElementById(id: string): boolean {
  const el = document.getElementById(id);
  if (!(el instanceof HTMLElement)) return false;
  if (document.activeElement === el) return true;
  el.focus({ preventScroll: true });
  return document.activeElement === el;
}

function focusHashTarget(): boolean {
  const id = decodeHashId(window.location.hash);
  if (!id) return false;
  return focusElementById(id);
}

/** Kept out of call-site control flow so `"onscrollend" in window` cannot narrow `window` to `never`. */
function canUseScrollEndEvent(): boolean {
  return typeof window !== "undefined" && "onscrollend" in window;
}

/**
 * Next.js hash navigations can leave focus on the clicked link and may update
 * `location.hash` slightly after the click. Retry briefly with an explicit id.
 */
function focusTargetAfterScroll(id: string) {
  const started = Date.now();
  const attempt = () => {
    if (focusElementById(id)) return;
    if (Date.now() - started > 700) return;
    window.setTimeout(attempt, 50);
  };

  if (canUseScrollEndEvent()) {
    const onEnd = () => {
      window.clearTimeout(fallback);
      attempt();
    };
    const fallback = window.setTimeout(() => {
      window.removeEventListener("scrollend", onEnd);
      attempt();
    }, 500);
    window.addEventListener("scrollend", onEnd, { once: true });
    return;
  }

  window.setTimeout(attempt, 50);
}

function onPopState() {
  const id = decodeHashId(window.location.hash);
  if (id) focusTargetAfterScroll(id);
}

function samePageHashId(anchor: HTMLAnchorElement): string | null {
  const href = anchor.getAttribute("href");
  if (!href || !href.includes("#")) return null;
  try {
    const url = new URL(href, window.location.href);
    if (url.origin !== window.location.origin) return null;
    if (url.pathname !== window.location.pathname) return null;
    return decodeHashId(url.hash);
  } catch {
    return null;
  }
}

/**
 * Moves focus to the in-page hash target after navigation (including
 * Next.js App Router hash-only transitions that may not fire `hashchange`).
 */
export function HashSectionFocus() {
  useEffect(() => {
    focusHashTarget();

    window.addEventListener("hashchange", focusHashTarget);
    window.addEventListener("popstate", onPopState);

    function onClick(event: MouseEvent) {
      // Next.js <Link> preventDefaults the click; listen in capture instead.
      if (event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const anchor = (event.target as Element | null)?.closest?.("a");
      if (!(anchor instanceof HTMLAnchorElement)) return;
      const id = samePageHashId(anchor);
      if (!id) return;
      focusTargetAfterScroll(id);
    }

    document.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("hashchange", focusHashTarget);
      window.removeEventListener("popstate", onPopState);
      document.removeEventListener("click", onClick, true);
    };
  }, []);

  return null;
}
