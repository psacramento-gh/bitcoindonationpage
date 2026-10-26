import {
  BookOpenIcon,
  CodeXmlIcon,
  FileTextIcon,
  Gamepad2Icon,
  MusicIcon,
  CameraIcon,
} from "lucide-react";
import { ExternalLinkSiteIcon } from "@/components/external-link-site-icon";
import { APP_NAME } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { RecognizedLinkSite } from "@/lib/external-links";

type PlatformMark =
  | { kind: "site"; site: Exclude<RecognizedLinkSite, "other">; label: string }
  | { kind: "custom"; label: string; icon: "spotify" | "music" | "document" | "education" };

type UseCase = {
  title: string;
  body: string;
  example: string;
  icon: typeof Gamepad2Icon;
  /** Soft pastel surface token — light/dark via CSS variables in globals.css */
  tint: "rose" | "violet" | "sky" | "amber" | "mint" | "slate";
  platforms: readonly PlatformMark[];
};

const useCases: readonly UseCase[] = [
  {
    title: "Creators & Streamers",
    body: "Get support from your audience while doing what you love.",
    example: "Add the link to your Twitch or YouTube channel.",
    icon: Gamepad2Icon,
    tint: "violet",
    platforms: [
      { kind: "site", site: "twitch", label: "Twitch" },
      { kind: "site", site: "youtube", label: "YouTube" },
    ],
  },
  {
    title: "Social Media Creators",
    body: "Share your donation page on Instagram, TikTok, and other platforms.",
    example: "Add the link to your profile bio.",
    icon: CameraIcon,
    tint: "rose",
    platforms: [
      { kind: "site", site: "instagram", label: "Instagram" },
      { kind: "site", site: "tiktok", label: "TikTok" },
    ],
  },
  {
    title: "Developers",
    body: "Fund your open-source work, projects, and tools.",
    example: "Add the link to your GitHub profile or README.",
    icon: CodeXmlIcon,
    tint: "slate",
    platforms: [{ kind: "site", site: "github", label: "GitHub" }],
  },
  {
    title: "Writers & Journalists",
    body: "Let readers support independent writing and reporting.",
    example: "Add the link to your website or newsletter.",
    icon: FileTextIcon,
    tint: "amber",
    platforms: [{ kind: "custom", label: "Website or newsletter", icon: "document" }],
  },
  {
    title: "Artists & Musicians",
    body: "Receive appreciation for your art, music, and creative work.",
    example: "Share the link on your music profile or website.",
    icon: MusicIcon,
    tint: "mint",
    platforms: [
      { kind: "custom", label: "Spotify", icon: "spotify" },
      { kind: "custom", label: "Music", icon: "music" },
    ],
  },
  {
    title: "Educators & Communities",
    body: "Get support for sharing knowledge, research, and community initiatives.",
    example: "Add the link to your website or event materials.",
    icon: BookOpenIcon,
    tint: "sky",
    platforms: [{ kind: "custom", label: "Education or community", icon: "education" }],
  },
] as const;

const tintClass: Record<UseCase["tint"], string> = {
  rose: "bg-use-case-rose",
  violet: "bg-use-case-violet",
  sky: "bg-use-case-sky",
  amber: "bg-use-case-amber",
  mint: "bg-use-case-mint",
  slate: "bg-use-case-slate",
};

function SpotifyMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={cn("size-3.5 shrink-0", className)}
      fill="currentColor"
    >
      <path d="M12 1.5C6.2 1.5 1.5 6.2 1.5 12S6.2 22.5 12 22.5 22.5 17.8 22.5 12 17.8 1.5 12 1.5Zm4.86 15.18a.66.66 0 0 1-.9.22c-2.47-1.51-5.58-1.85-9.24-1.01a.66.66 0 1 1-.3-1.29c4.02-.92 7.45-.52 10.22 1.17a.66.66 0 0 1 .22.91Zm1.3-2.89a.82.82 0 0 1-1.13.27c-2.83-1.74-7.14-2.24-10.49-1.23a.82.82 0 1 1-.48-1.57c3.82-1.16 8.57-.6 11.83 1.4a.82.82 0 0 1 .27 1.13Zm.11-3.01c-3.39-2.01-8.98-2.2-12.22-1.22a.99.99 0 1 1-.57-1.9c3.72-1.12 9.9-.9 13.83 1.42a.99.99 0 1 1-1.04 1.7Z" />
    </svg>
  );
}

function PlatformIcon({ mark }: { mark: PlatformMark }) {
  if (mark.kind === "site") {
    return (
      <ExternalLinkSiteIcon
        site={mark.site}
        className="size-3.5 text-muted-foreground"
        decorative
      />
    );
  }
  if (mark.icon === "spotify") {
    return <SpotifyMark className="text-muted-foreground" />;
  }
  if (mark.icon === "music") {
    return <MusicIcon className="size-3.5 text-muted-foreground" aria-hidden="true" />;
  }
  if (mark.icon === "document") {
    return <FileTextIcon className="size-3.5 text-muted-foreground" aria-hidden="true" />;
  }
  return <BookOpenIcon className="size-3.5 text-muted-foreground" aria-hidden="true" />;
}

export function HomeUseCases() {
  return (
    <section id="use-cases" tabIndex={-1} className="grid gap-6 scroll-mt-16 outline-none">
      <div className="grid gap-3">
        <p className="text-sm font-medium tracking-wide text-primary uppercase">Use cases</p>
        <h2 className="text-2xl font-medium tracking-tight text-balance">
          Made for people who create, share, and contribute.
        </h2>
        <p className="max-w-2xl text-muted-foreground text-pretty">
          {APP_NAME} can be used by anyone who wants to receive support for their work, projects, or
          activities. You don&apos;t need to be a Bitcoin expert — just create a page and share the link.
        </p>
      </div>

      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {useCases.map(({ title, body, example, icon: Icon, tint, platforms }) => (
          <li
            key={title}
            className={cn(
              "grid grid-rows-[auto_1fr_auto] gap-3 rounded-2xl p-4 sm:p-5",
              tintClass[tint],
            )}
          >
            <div
              className="flex size-10 items-center justify-center rounded-xl bg-background/70"
              aria-hidden="true"
            >
              <Icon className="size-5 text-foreground/80" />
            </div>
            <div className="grid gap-1.5">
              <h3 className="text-base font-medium text-foreground">{title}</h3>
              <p className="text-sm leading-6 text-muted-foreground">{body}</p>
            </div>
            <div className="grid gap-2 rounded-xl bg-background/55 px-3 py-2.5">
              <p className="text-xs font-medium text-muted-foreground">Example</p>
              <p className="text-sm leading-5 text-foreground/90">{example}</p>
              <ul className="flex flex-wrap items-center gap-2 pt-0.5" aria-label="Where people often share">
                {platforms.map((mark) => (
                  <li
                    key={mark.label}
                    className="inline-flex items-center gap-1.5 rounded-md bg-background/80 px-2 py-1 text-xs text-muted-foreground"
                  >
                    <PlatformIcon mark={mark} />
                    <span>{mark.label}</span>
                  </li>
                ))}
              </ul>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
