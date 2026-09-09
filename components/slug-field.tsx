"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import { Field } from "@/components/form-fields";
import { Input } from "@/components/ui/input";
import { slugFormatError } from "@/lib/slugs";
import { checkSlugAvailability } from "@/lib/slug-availability";

const subscribe = () => () => {};
const serverOrigin = () => process.env.NEXT_PUBLIC_APP_URL || "https://bitcoindonationpage.vercel.app";
const browserOrigin = () => window.location.origin;

export function SlugField({ value, onChange, error, currentSlug, onCheckStart }: {
  value: string;
  onChange: (value: string) => void;
  error?: string;
  currentSlug?: string;
  onCheckStart?: () => void;
}) {
  const origin = useSyncExternalStore(subscribe, browserOrigin, serverOrigin);
  const [checked, setChecked] = useState<{ value: string; error: string | null } | null>(null);
  const [checking, setChecking] = useState(false);
  const request = useRef(0);
  const localError = checked?.value === value ? checked.error : null;
  const message = error || localError || undefined;

  async function check() {
    onCheckStart?.();
    const id = ++request.current;
    const slug = value.trim().toLowerCase();
    const formatError = slugFormatError(slug);
    if (formatError || slug === currentSlug) {
      setChecked({ value, error: formatError });
      setChecking(false);
      return;
    }
    setChecking(true);
    const result = await checkSlugAvailability(slug);
    if (request.current === id) {
      setChecked({ value, error: result });
      setChecking(false);
    }
  }

  return <Field id="slug" label="Custom URL" error={message}>
    <div className="flex min-w-0 flex-wrap items-center rounded-lg border border-input focus-within:ring-2 focus-within:ring-ring/50">
      <span className="max-w-full break-all px-3 py-2 text-xs text-muted-foreground">{origin}/</span>
      <Input id="slug" value={value} placeholder="support-my-work" maxLength={48}
        onChange={(event) => { request.current++; setChecking(false); setChecked(null); onChange(event.target.value.toLowerCase()); }}
        onBlur={check} aria-invalid={Boolean(message)} aria-describedby={message ? "slug-error slug-hint" : "slug-hint slug-status"}
        autoCapitalize="none" autoCorrect="off" spellCheck={false}
        className="h-11 min-w-36 flex-1 border-0 shadow-none focus-visible:ring-0" />
    </div>
    <p id="slug-hint" className="text-sm text-muted-foreground">3–48 lowercase letters, numbers, or hyphens. This is the link you will share.</p>
    <p id="slug-status" role="status" className="text-sm text-muted-foreground">
      {checking ? "Checking availability…" : !message && checked?.value === value ? value.trim() === currentSlug ? "Your current URL." : "Available. This URL will be claimed when you publish." : ""}
    </p>
    {message && !slugFormatError(value.trim()) ? <button type="button" onClick={check} disabled={checking} className="w-fit text-sm underline underline-offset-4">Check again</button> : null}
  </Field>;
}
