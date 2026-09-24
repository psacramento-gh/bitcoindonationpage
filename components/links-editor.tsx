"use client";

import { TextField } from "@/components/form-fields";
import { Button } from "@/components/ui/button";
import { LINK_LABEL_MAX, LINKS_MAX } from "@/lib/constants";
import { createDraftLink, type DraftLink } from "@/lib/types";
import type { LinkFieldErrors } from "@/lib/validation";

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
  function updateLink(id: string, key: "label" | "url", value: string) {
    onChange(
      links.map((link) => (link.id === id ? { ...link, [key]: value } : link))
    );
  }

  function addLink() {
    if (links.length >= LINKS_MAX) return;
    onChange([...links, createDraftLink()]);
  }

  function removeLink(id: string) {
    onChange(links.filter((link) => link.id !== id));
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
            return (
              <li
                key={link.id}
                className="grid gap-3 rounded-xl p-4 ring-1 ring-foreground/10"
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
