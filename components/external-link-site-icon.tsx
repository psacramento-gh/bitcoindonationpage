import { Globe } from "lucide-react";
import type { RecognizedLinkSite } from "@/lib/external-links";
import { cn } from "@/lib/utils";

type IconProps = {
  className?: string;
  title?: string;
  /** When true, hide from assistive tech (use when a visible text label is present). */
  decorative?: boolean;
};

function BrandSvg({
  className,
  title,
  children,
  label,
  decorative,
}: IconProps & { children: React.ReactNode; label: string; decorative?: boolean }) {
  if (decorative) {
    return (
      <svg
        viewBox="0 0 24 24"
        aria-hidden="true"
        className={cn("size-4 shrink-0", className)}
        fill="currentColor"
      >
        {children}
      </svg>
    );
  }
  return (
    <svg
      viewBox="0 0 24 24"
      role="img"
      aria-label={title ?? label}
      className={cn("size-4 shrink-0", className)}
      fill="currentColor"
    >
      {title ? <title>{title}</title> : null}
      {children}
    </svg>
  );
}

function GitHubIcon(props: IconProps) {
  return (
    <BrandSvg {...props} label="GitHub">
      <path d="M12 2C6.477 2 2 6.486 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.009-.866-.013-1.7-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.486 17.523 2 12 2Z" />
    </BrandSvg>
  );
}

function InstagramIcon(props: IconProps) {
  return (
    <BrandSvg {...props} label="Instagram">
      <path d="M7.75 2h8.5A5.75 5.75 0 0 1 22 7.75v8.5A5.75 5.75 0 0 1 16.25 22h-8.5A5.75 5.75 0 0 1 2 16.25v-8.5A5.75 5.75 0 0 1 7.75 2Zm0 1.5A4.25 4.25 0 0 0 3.5 7.75v8.5A4.25 4.25 0 0 0 7.75 20.5h8.5a4.25 4.25 0 0 0 4.25-4.25v-8.5A4.25 4.25 0 0 0 16.25 3.5h-8.5Zm8.75 1.75a1.125 1.125 0 1 1 0 2.25 1.125 1.125 0 0 1 0-2.25ZM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 1.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Z" />
    </BrandSvg>
  );
}

function XIcon(props: IconProps) {
  return (
    <BrandSvg {...props} label="X">
      <path d="M18.244 2H21.5l-7.5 8.57L22.5 22h-6.438l-5.037-6.58L5.5 22H2.24l8.03-9.17L1.5 2h6.594l4.55 6.03L18.244 2Zm-1.13 18.14h1.788L7.01 3.76H5.09l12.024 16.38Z" />
    </BrandSvg>
  );
}

function TwitchIcon(props: IconProps) {
  return (
    <BrandSvg {...props} label="Twitch">
      <path d="M4.25 2 3 5.25v14.5h4.5V22l2.5-2.25h3.75L19.5 14V2H4.25Zm13.5 11.25-2.75 2.75h-3.5L9 18.5v-2.5H5.75V3.75h12v9.5ZM14 6.5h1.75v5H14v-5Zm-4.5 0H11.25v5H9.5v-5Z" />
    </BrandSvg>
  );
}

function YouTubeIcon(props: IconProps) {
  return (
    <BrandSvg {...props} label="YouTube">
      <path d="M23.5 7.5a3.4 3.4 0 0 0-2.4-2.4C19.2 4.6 12 4.6 12 4.6s-7.2 0-9.1.5A3.4 3.4 0 0 0 .5 7.5 35.6 35.6 0 0 0 0 12a35.6 35.6 0 0 0 .5 4.5 3.4 3.4 0 0 0 2.4 2.4c1.9.5 9.1.5 9.1.5s7.2 0 9.1-.5a3.4 3.4 0 0 0 2.4-2.4A35.6 35.6 0 0 0 24 12a35.6 35.6 0 0 0-.5-4.5ZM9.75 15.5v-7l6.2 3.5-6.2 3.5Z" />
    </BrandSvg>
  );
}

function LinkedInIcon(props: IconProps) {
  return (
    <BrandSvg {...props} label="LinkedIn">
      <path d="M4.98 3.5C4.98 4.88 3.86 6 2.5 6S0 4.88 0 3.5 1.12 1 2.5 1s2.48 1.12 2.48 2.5ZM.5 8.5h4V23h-4V8.5Zm7.5 0h3.84v1.98h.05c.53-1 1.84-2.06 3.79-2.06 4.05 0 4.8 2.67 4.8 6.14V23h-4v-6.67c0-1.59-.03-3.63-2.21-3.63-2.21 0-2.55 1.73-2.55 3.51V23h-4V8.5Z" />
    </BrandSvg>
  );
}

function DiscordIcon(props: IconProps) {
  return (
    <BrandSvg {...props} label="Discord">
      <path d="M19.27 5.33A17.1 17.1 0 0 0 14.95 4c-.2.36-.43.85-.59 1.23a16.1 16.1 0 0 0-4.72 0A10.7 10.7 0 0 0 9.05 4a17.2 17.2 0 0 0-4.33 1.35C2.05 9.1 1.37 12.74 1.7 16.33A17.4 17.4 0 0 0 6.7 19c.36-.5.68-.99.96-1.52a11.1 11.1 0 0 1-1.51-.74c.13-.09.25-.19.37-.29a12.3 12.3 0 0 0 10.96 0c.12.11.24.2.37.29-.48.29-.99.54-1.52.74.28.53.6 1.02.96 1.52a17.3 17.3 0 0 0 5-2.67c.4-4.15-.68-7.76-2.98-11ZM8.7 14.4c-.96 0-1.75-.9-1.75-2s.77-2 1.75-2 1.77.9 1.75 2-.78 2-1.75 2Zm6.6 0c-.96 0-1.75-.9-1.75-2s.77-2 1.75-2 1.77.9 1.75 2-.79 2-1.75 2Z" />
    </BrandSvg>
  );
}

function TelegramIcon(props: IconProps) {
  return (
    <BrandSvg {...props} label="Telegram">
      <path d="M11.94 14.54 9.4 16.9l-.55-3.87 8.5-7.67-10.5 6.5L2 11.3l18.5-6.5L11.94 14.54Zm.5 1.24 1.67 4.98c.2.6.5.7.94.4l2.26-1.82 3.5 2.58c.64.35 1.1.17 1.26-.6L23.8 4.6c.23-.95-.36-1.37-1-.98L1.86 10.8c-.92.36-.9.87-.16 1.1l5.4 1.68 12.5-7.87c.59-.36 1.13-.16.69.23l-7.85 9.84Z" />
    </BrandSvg>
  );
}

function FacebookIcon(props: IconProps) {
  return (
    <BrandSvg {...props} label="Facebook">
      <path d="M14 9h3V6h-3c-2.2 0-4 1.8-4 4v2H7v3h3v7h3v-7h3.1l.9-3H13v-2c0-.6.4-1 1-1Z" />
    </BrandSvg>
  );
}

function TikTokIcon(props: IconProps) {
  return (
    <BrandSvg {...props} label="TikTok">
      <path d="M19.6 7.2a6.4 6.4 0 0 1-3.7-1.2v7.4a5.7 5.7 0 1 1-5.7-5.7c.3 0 .6 0 .9.1v2.8a2.9 2.9 0 1 0 2 2.8V2h2.8c.2 1.5 1.1 2.9 2.4 3.8A6.4 6.4 0 0 0 21 7.2h-1.4Z" />
    </BrandSvg>
  );
}

function BlueskyIcon(props: IconProps) {
  return (
    <BrandSvg {...props} label="Bluesky">
      <path d="M12 11.6c-1.5-2.9-5.5-8.3-9.2-8.3C1.1 3.3 0 4.4 0 6.2c0 1.3.5 3.3 4.5 7.4 1.7 1.7 3.4 2.8 4.6 3.2-.1-.5-.1-1.1-.1-1.7 0-2.2.9-3.4 2.9-3.4s2.9 1.2 2.9 3.4c0 .6 0 1.2-.1 1.7 1.2-.4 2.9-1.5 4.6-3.2 4-4.1 4.5-6.1 4.5-7.4 0-1.8-1.1-2.9-2.8-2.9-3.7 0-7.7 5.4-9.2 8.3Z" />
    </BrandSvg>
  );
}

const SITE_ICONS: Record<
  Exclude<RecognizedLinkSite, "other">,
  (props: IconProps) => React.ReactNode
> = {
  github: GitHubIcon,
  instagram: InstagramIcon,
  x: XIcon,
  twitch: TwitchIcon,
  youtube: YouTubeIcon,
  linkedin: LinkedInIcon,
  discord: DiscordIcon,
  telegram: TelegramIcon,
  facebook: FacebookIcon,
  tiktok: TikTokIcon,
  bluesky: BlueskyIcon,
};

export function ExternalLinkSiteIcon({
  site,
  className,
  decorative = false,
}: {
  site: RecognizedLinkSite;
  className?: string;
  decorative?: boolean;
}) {
  if (site === "other") {
    return <Globe aria-hidden className={cn("size-4 shrink-0", className)} />;
  }
  const Icon = SITE_ICONS[site];
  return <Icon className={className} decorative={decorative} />;
}
