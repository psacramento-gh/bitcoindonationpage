import {
  BracesIcon,
  DownloadIcon,
  FileCodeIcon,
  GitForkIcon,
  HandshakeIcon,
  LayersIcon,
  LeafIcon,
  QrCodeIcon,
  TargetIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { APP_NAME, GITHUB_REPO_URL } from "@/lib/constants";

const principles = [
  {
    title: "No business model",
    body: "No monetization strategy, paid tiers, advertising or plans to turn users into customers. Free today, free forever.",
    icon: HandshakeIcon,
  },
  {
    title: "Minimal by design",
    body: "Built to require minimal computing resources, infrastructure and maintenance, keeping operating costs low.",
    icon: LeafIcon,
  },
  {
    title: "Designed to be replicated",
    body: "Open-source software designed to be easy to copy, adapt, independently host and operate.",
    icon: GitForkIcon,
  },
  {
    title: "No platform lock-in",
    body: "We believe you should be able to take your QR codes, payment details and entire donation page with you. What you create belongs to you, not the platform.",
    icon: DownloadIcon,
  },
] as const;

const portabilityItems = [
  {
    title: "QR codes",
    format: "PNG · SVG",
    icon: QrCodeIcon,
    status: "available" as const,
  },
  {
    title: "Donation page",
    format: "HTML",
    icon: FileCodeIcon,
    status: "available" as const,
  },
  {
    title: "Configuration",
    format: "JSON",
    icon: BracesIcon,
    status: "planned" as const,
  },
  {
    title: "Content & assets",
    format: "Images, text and more",
    icon: LayersIcon,
    status: "planned" as const,
  },
] as const;

export function HomeFree() {
  return (
    <section id="free-forever" tabIndex={-1} className="grid gap-10 scroll-mt-16 outline-none">
      <div className="grid gap-6">
        <div className="grid gap-3">
          <a
            href={GITHUB_REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="w-fit text-sm font-medium tracking-wide text-primary uppercase underline-offset-4 hover:underline"
          >
            Open Source
          </a>
          <h2 className="text-2xl font-medium tracking-tight text-balance">
            Free forever. Built for independence.
          </h2>
          <p className="max-w-2xl text-muted-foreground text-pretty">
            {APP_NAME} is not a business. It is a free and open-source project designed to make receiving
            Bitcoin donations accessible to everyone, without subscriptions, platform fees or commercial
            dependencies.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-border/80 px-5 py-6">
            <p className="text-4xl font-medium tracking-tight">€0</p>
            <p className="mt-2 text-sm text-muted-foreground">Monthly fee</p>
          </div>
          <div className="rounded-xl border border-border/80 px-5 py-6">
            <p className="text-4xl font-medium tracking-tight">0%</p>
            <p className="mt-2 text-sm text-muted-foreground">Platform fee</p>
          </div>
        </div>

        <p className="text-sm text-muted-foreground">
          Bitcoin network and wallet fees may still apply.
        </p>
      </div>

      <ul className="grid gap-4 sm:grid-cols-2">
        {principles.map(({ title, body, icon: Icon }) => (
          <li key={title} className="grid gap-3 rounded-xl border border-border/80 p-5">
            <div className="flex size-10 items-center justify-center rounded-xl bg-muted/60">
              <Icon className="size-4 text-muted-foreground" aria-hidden="true" />
            </div>
            <div className="grid gap-1">
              <h3 className="text-base font-medium">{title}</h3>
              <p className="text-sm leading-6 text-muted-foreground">{body}</p>
            </div>
          </li>
        ))}
      </ul>

      <div className="grid gap-5">
        <div className="grid gap-2">
          <h3 className="text-xl font-medium tracking-tight text-balance">Take everything with you</h3>
          <p className="max-w-2xl text-sm leading-6 text-muted-foreground text-pretty">
            Our commitment is to make everything you create available in open, portable and reusable formats.
          </p>
        </div>

        <ul className="grid gap-3 sm:grid-cols-2">
          {portabilityItems.map(({ title, format, icon: Icon, status }) => (
            <li
              key={title}
              className="flex items-start gap-3 rounded-xl border border-border/80 px-4 py-3.5"
            >
              <Icon className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              <div className="grid min-w-0 flex-1 gap-0.5">
                <p className="text-sm font-medium text-foreground">{title}</p>
                <p className="text-sm text-muted-foreground">{format}</p>
              </div>
              {status === "planned" ? (
                <Badge variant="outline" className="shrink-0">
                  Planned
                </Badge>
              ) : null}
            </li>
          ))}
        </ul>
      </div>

      <div className="grid gap-5">
        <div className="h-px w-full bg-border" role="separator" aria-hidden="true" />
        <p className="flex items-start gap-3 text-base font-medium text-foreground text-pretty">
          <TargetIcon className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <span>Our goal is to help people receive donations without becoming dependent on us.</span>
        </p>
      </div>
    </section>
  );
}