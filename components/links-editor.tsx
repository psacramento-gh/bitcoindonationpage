"use client";

import { useEffect, useRef, useState } from "react";
import { TextField } from "@/components/form-fields";
import { Button } from "@/components/ui/button";
import { LINK_LABEL_MAX, LINKS_MAX } from "@/lib/constants";
import { createDraftLink, type DraftLink } from "@/lib/types";
import type { LinkFieldErrors } from "@/lib/validation";
import { cn } from "@/lib/utils";

export function LinksEditor({
  links,
  onChange,
  linkErrors = [],
  sectionError,
}: {
  links: DraftLink[];
  onChange: (links: DraftLink[]) => void;
  linkErrors?: LinkFieldErrors[];
  sectionError?: string;
}) {
  const linksRef = useRef(links);
  const [seededIds] = useState(() => new Set(links.map((link) => link.id)));
  const [leaving, setLeaving] = useState<Set<string>>(() => new Set());
  const leavingRef = useRef(leaving);
  const removeTimers = useRef(new Map<string, number>());

  useEffect(() => {
    linksRef.current = links;
    leavingRef.current = leaving;
  }, [links, leaving]);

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
    if (!leavingRef.current.has(id)) return;
    onChange(linksRef.current.filter((link) => link.id !== id));
    setLeaving((current) => {
      if (!current.has(id)) return current;
      const next = new Set(current);
      next.delete(id);
      return next;
    });
  }

  function removeLink(id: string) {
    if (leavingRef.current.has(id)) return;
    setLeaving((current) => {
      const next = new Set(current);
      next.add(id);
      return next;
    });
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = window.setTimeout(() => finishRemove(id), reduce ? 120 : 160);
    removeTimers.current.set(id, timer);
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
        </p>
      </div>

      {links.length > 0 ? (
        <ul className="grid gap-4">
          {links.map((link, index) => {
            const errors = linkErrors[index] ?? {};
            const isNew = !seededIds.has(link.id);
            const isLeaving = leaving.has(link.id);
            return (
              <li
                key={link.id}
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
                <div className="grid gap-3 sm:grid-cols-2">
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
                    error={errors.url}
                    placeholder="https://example.com"
                  />
                </div>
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
