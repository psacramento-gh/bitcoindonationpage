import { CodeXmlIcon, NewspaperIcon, PaletteIcon, UsersIcon, VideoIcon } from "lucide-react";
import { ExternalLinkSiteIcon } from "@/components/external-link-site-icon";
import { PlatformIcon as EmbedPlatformIcon } from "@/components/platform-icons";
import { APP_NAME } from "@/lib/constants";
import type { RecognizedLinkSite } from "@/lib/external-links";
import { cn } from "@/lib/utils";

type PlatformMark =
  | { kind: "site"; site: Exclude<RecognizedLinkSite, "other">; label: string }
  | { kind: "embed"; id: string; label: string }
  | { kind: "custom"; label: string; icon: "palette" | "community" };

type UseCase = {
  title: string;
  body: string;
  example: string;
  icon: typeof VideoIcon;
  /** Soft pastel surface token — light/dark via CSS variables in globals.css */
  tint: "violet" | "sky" | "amber" | "slate" | "mint";
  platforms: readonly PlatformMark[];
};

const useCases: readonly UseCase[] = [
  {
    title: "Creators",
    body: "Get support from your audience on Twitch, YouTube, Instagram, TikTok, and beyond.",
    example: "Add the link to your channel, profile bio, or content description.",
    icon: VideoIcon,
    tint: "violet",
    platforms: [
      { kind: "site", site: "twitch", label: "Twitch" },
      { kind: "site", site: "youtube", label: "YouTube" },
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
    title: "Journalists & Educators",
    body: "Let readers support independent reporting, writing, and educational work.",
    example: "Add the link to your WordPress site, Substack, or course materials.",
    icon: NewspaperIcon,
    tint: "amber",
    platforms: [
      { kind: "embed", id: "wordpress", label: "WordPress" },
      { kind: "embed", id: "substack", label: "Substack" },
    ],
  },
  {
    title: "Artists & Communities",
    body: "Receive support for art, creative projects, and community initiatives.",
    example: "Share the link on your portfolio, event page, or community space.",
    icon: PaletteIcon,
    tint: "mint",
    platforms: [
      { kind: "custom", label: "Portfolio", icon: "palette" },
      { kind: "site", site: "discord", label: "Discord" },
    ],
  },
] as const;

const tintClass: Record<UseCase["tint"], string> = {
  violet: "bg-use-case-violet",
  sky: "bg-use-case-sky",
  amber: "bg-use-case-amber",
  slate: "bg-use-case-slate",
  mint: "bg-use-case-mint",
};

function PlatformMarkIcon({ mark }: { mark: PlatformMark }) {
  if (mark.kind === "site") {
    return (
      <ExternalLinkSiteIcon
        site={mark.site}
        className="size-3.5 text-muted-foreground"
        decorative
      />
    );
  }
  if (mark.kind === "embed") {
    return (
      <span className="inline-flex size-3.5 shrink-0 items-center justify-center text-muted-foreground [&_svg]:size-3.5">
        <EmbedPlatformIcon id={mark.id} />
      </span>
    );
  }
  if (mark.icon === "palette") {
    return <PaletteIcon className="size-3.5 text-muted-foreground" aria-hidden="true" />;
  }
  return <UsersIcon className="size-3.5 text-muted-foreground" aria-hidden="true" />;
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

      <ul className="grid gap-3 sm:grid-cols-2">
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
                    <PlatformMarkIcon mark={mark} />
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
