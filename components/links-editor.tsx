"use client";

import { useEffect, useRef, useState } from "react";
import { DomainLinkVerifyPanel } from "@/components/domain-link-verify-panel";
import { GithubLinkVerifyPanel } from "@/components/github-link-verify-panel";
import { TextField } from "@/components/form-fields";
import { Button } from "@/components/ui/button";
import { LINK_LABEL_MAX, LINKS_MAX } from "@/lib/constants";
import {
  canonicalDomainLinkUrl,
  isVerifiableDomainUrl,
} from "@/lib/link-verification/domain";
import {
  canonicalGithubProfileUrl,
  isVerifiableGithubProfileUrl,
} from "@/lib/link-verification/github-profile";
import {
  findVerificationForUrl,
  verificationLinkKey,
} from "@/lib/link-verification/match";
import type { LinkVerificationManageView } from "@/lib/link-verification/types";
import { normalizeExternalUrl } from "@/lib/external-links";
import { createDraftLink, type DraftLink } from "@/lib/types";
import type { LinkFieldErrors } from "@/lib/validation";
import { cn } from "@/lib/utils";

function sameIds(left: string[], right: string[]) {
  return left.length === right.length && left.every((id, index) => id === right[index]);
}

export function LinksEditor({
  links,
  onChange,
  linkErrors = [],
  sectionError,
  verificationMode = "none",
  savedLinks = [],
  verifications = [],
  onVerificationsChange,
  pageUrl = "",
}: {
  links: DraftLink[];
  onChange: (links: DraftLink[]) => void;
  linkErrors?: LinkFieldErrors[];
  sectionError?: string;
  /** Manage flow can verify GitHub / domains; create shows a short note only. */
  verificationMode?: "none" | "create" | "manage";
  /** Saved (published) links — verification requires the URL to already be saved. */
  savedLinks?: Array<{ label: string; url: string }>;
  verifications?: LinkVerificationManageView[];
  onVerificationsChange?: (next: LinkVerificationManageView[]) => void;
  /** Public donation page URL used for GitHub profile link-back verification. */
  pageUrl?: string;
}) {
  const [seededIds] = useState(() => new Set(links.map((link) => link.id)));
  const [ghosts, setGhosts] = useState<DraftLink[]>([]);
  const [order, setOrder] = useState<string[]>(() => links.map((link) => link.id));
  const removeTimers = useRef(new Map<string, number>());

  const liveIds = new Set(links.map((link) => link.id));
  const ghostIds = new Set(ghosts.map((link) => link.id));
  const nextOrder = order.filter((id) => liveIds.has(id) || ghostIds.has(id));
  const seen = new Set(nextOrder);
  for (const link of links) {
    if (!seen.has(link.id)) nextOrder.push(link.id);
  }
  if (!sameIds(order, nextOrder)) {
    setOrder(nextOrder);
  }

  const byId = new Map<string, DraftLink>();
  for (const link of links) byId.set(link.id, link);
  for (const ghost of ghosts) {
    if (!byId.has(ghost.id)) byId.set(ghost.id, ghost);
  }
  const rows = (sameIds(order, nextOrder) ? order : nextOrder)
    .flatMap((id) => {
      const link = byId.get(id);
      return link ? [link] : [];
    });

  useEffect(() => {
    const timers = removeTimers.current;
    return () => {
      for (const timer of timers.values()) window.clearTimeout(timer);
    };
  }, []);

  function updateLink(id: string, key: "label" | "url", value: string) {
    onChange(
      links.map((link) => (link.id === id ? { ...link, [key]: value } : link))
    );
  }

  function addLink() {
    if (links.length >= LINKS_MAX) return;
    onChange([...links, createDraftLink()]);
  }

  function finishRemove(id: string) {
    const timer = removeTimers.current.get(id);
    if (timer !== undefined) {
      window.clearTimeout(timer);
      removeTimers.current.delete(id);
    }
    setGhosts((current) =>
      current.some((link) => link.id === id) ? current.filter((link) => link.id !== id) : current
    );
  }

  function removeLink(id: string) {
    if (ghostIds.has(id) || removeTimers.current.has(id)) return;
    const link = links.find((item) => item.id === id);
    if (!link) return;
    // The draft drops the link now. The ghost only keeps the row mounted for the fade,
    // so leaving this step cannot save a link the user already removed.
    setGhosts((current) => [...current, link]);
    onChange(links.filter((item) => item.id !== id));
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = window.setTimeout(() => finishRemove(id), reduce ? 120 : 160);
    removeTimers.current.set(id, timer);
  }

  function upsertVerification(next: LinkVerificationManageView | null, url: string) {
    if (!onVerificationsChange) return;
    const key = verificationLinkKey(url);
    const withoutCurrent = verifications.filter(
      (item) => verificationLinkKey(item.linkUrl) !== key
    );
    if (!next) {
      onVerificationsChange(withoutCurrent);
      return;
    }
    onVerificationsChange([...withoutCurrent, next]);
  }

  return (
    <section className="grid gap-4" aria-labelledby="links-heading">
      <div className="grid gap-1">
        <h2 id="links-heading" className="text-sm font-medium">
          Links (optional)
        </h2>
        <p className="text-sm text-muted-foreground">
          Add websites or profiles where people can find you. Each link needs a
          label and a URL.
          {verificationMode === "create"
            ? " After publishing, you can verify GitHub profiles and website domains from Manage."
            : null}
          {verificationMode === "manage"
            ? " GitHub personal profiles and custom website domains can optionally be verified so donors see a connected badge."
            : null}
        </p>
      </div>

      {rows.length > 0 ? (
        <ul className="grid gap-4">
          {rows.map((link) => {
            const parentIndex = links.findIndex((item) => item.id === link.id);
            const errors = parentIndex >= 0 ? (linkErrors[parentIndex] ?? {}) : {};
            const isNew = !seededIds.has(link.id);
            const isLeaving = ghostIds.has(link.id) && parentIndex < 0;
            const showGithubVerify =
              verificationMode === "manage" &&
              !isLeaving &&
              isVerifiableGithubProfileUrl(link.url);
            const showDomainVerify =
              verificationMode === "manage" &&
              !isLeaving &&
              !showGithubVerify &&
              isVerifiableDomainUrl(link.url);
            const githubCanonical = canonicalGithubProfileUrl(link.url);
            const domainCanonical = canonicalDomainLinkUrl(link.url);
            const githubSavedMatches = Boolean(
              githubCanonical &&
                savedLinks.some(
                  (saved) => canonicalGithubProfileUrl(saved.url) === githubCanonical
                )
            );
            const domainSavedMatches = Boolean(
              domainCanonical &&
                savedLinks.some(
                  (saved) => canonicalDomainLinkUrl(saved.url) === domainCanonical
                )
            );
            const verification = findVerificationForUrl(verifications, link.url) ?? null;
            return (
              <li
                key={link.id}
                inert={isLeaving}
                className={cn(
                  "link-row grid gap-3 rounded-xl p-4 ring-1 ring-foreground/10",
                  isNew && "is-new",
                  isLeaving && "is-leaving"
                )}
                onTransitionEnd={(event) => {
                  if (event.target !== event.currentTarget) return;
                  if (event.propertyName !== "opacity") return;
                  if (!isLeaving) return;
                  finishRemove(link.id);
                }}
              >
                <div className="grid items-start gap-3 sm:grid-cols-2">
                  <TextField
                    id={`link-label-${link.id}`}
                    label="Label"
                    value={link.label}
                    onChange={(value) => updateLink(link.id, "label", value)}
                    error={errors.label}
                    maxLength={LINK_LABEL_MAX}
                    placeholder="e.g. Website, GitHub, X, etc."
                  />
                  <TextField
                    id={`link-url-${link.id}`}
                    label="URL"
                    value={link.url}
                    onChange={(value) => updateLink(link.id, "url", value)}
                    onBlur={() => {
                      const normalized = normalizeExternalUrl(link.url);
                      if (normalized !== link.url) {
                        updateLink(link.id, "url", normalized);
                      }
                    }}
                    error={errors.url}
                    placeholder="https://example.com"
                  />
                </div>
                {showGithubVerify ? (
                  <GithubLinkVerifyPanel
                    url={link.url}
                    pageUrl={pageUrl}
                    savedUrlMatches={githubSavedMatches}
                    verification={verification}
                    onVerificationChange={(next) => upsertVerification(next, link.url)}
                  />
                ) : null}
                {showDomainVerify ? (
                  <DomainLinkVerifyPanel
                    url={link.url}
                    savedUrlMatches={domainSavedMatches}
                    verification={verification}
                    onVerificationChange={(next) => upsertVerification(next, link.url)}
                  />
                ) : null}
                <div>
                  <Button
                    type="button"
                    variant="ghost"
                    className="h-9 px-2 text-destructive hover:text-destructive"
                    onClick={() => removeLink(link.id)}
                  >
                    Remove link
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      ) : null}

      {sectionError ? (
        <p className="text-sm text-destructive" role="alert">
          {sectionError}
        </p>
      ) : null}

      <Button
        type="button"
        variant="outline"
        className="h-11 w-fit"
        onClick={addLink}
        disabled={links.length >= LINKS_MAX}
      >
        Add another link
      </Button>
    </section>
  );
}
