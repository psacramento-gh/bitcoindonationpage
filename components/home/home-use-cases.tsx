import {
  BookOpenIcon,
  CodeXmlIcon,
  GlobeIcon,
  HeartHandshakeIcon,
  NewspaperIcon,
  UsersIcon,
} from "lucide-react";
import { APP_NAME } from "@/lib/constants";
import { cn } from "@/lib/utils";

type Audience = {
  title: string;
  body: string;
  icon: typeof CodeXmlIcon;
  tint: "violet" | "sky" | "amber" | "slate" | "mint" | "rose";
};

const audiences: readonly Audience[] = [
  {
    title: "Open-source developers",
    body: "Receive support from a global community without relying exclusively on centralized sponsorship platforms.",
    icon: CodeXmlIcon,
    tint: "slate",
  },
  {
    title: "Independent journalists and media",
    body: "Diversify your funding channels and reduce dependence on conventional financial intermediaries.",
    icon: NewspaperIcon,
    tint: "amber",
  },
  {
    title: "Human rights defenders and activists",
    body: "Establish an alternative funding channel when conventional financial services are restricted or unavailable.",
    icon: HeartHandshakeIcon,
    tint: "rose",
  },
  {
    title: "Nonprofits and grassroots organizations",
    body: "Receive international Bitcoin donations without additional platform fees or dedicated payment infrastructure.",
    icon: UsersIcon,
    tint: "mint",
  },
  {
    title: "Financially excluded individuals",
    body: "Explore another way to receive financial support when banking and international payment services are inaccessible.",
    icon: GlobeIcon,
    tint: "sky",
  },
  {
    title: "Educators and researchers",
    body: "Fund independent research, educational initiatives and knowledge sharing through direct community support.",
    icon: BookOpenIcon,
    tint: "violet",
  },
] as const;

const tintClass: Record<Audience["tint"], string> = {
  violet: "bg-use-case-violet",
  sky: "bg-use-case-sky",
  amber: "bg-use-case-amber",
  slate: "bg-use-case-slate",
  mint: "bg-use-case-mint",
  rose: "bg-use-case-rose",
};

export function HomeUseCases() {
  return (
    <section id="audiences" tabIndex={-1} className="grid gap-6 scroll-mt-16 outline-none">
      <div className="grid gap-3">
        <h2 className="text-2xl font-medium tracking-tight text-balance">Built for those who need an alternative.</h2>
        <p className="max-w-2xl text-muted-foreground text-pretty">
          Whether you are building open-source software, defending human rights, conducting independent research or
          seeking an alternative to traditional payment services, {APP_NAME} provides another way to receive support.
        </p>
      </div>

      <ul className="grid gap-3 sm:grid-cols-2">
        {audiences.map(({ title, body, icon: Icon, tint }) => (
          <li
            key={title}
            className={cn("grid gap-3 rounded-2xl p-4 sm:p-5", tintClass[tint])}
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
          </li>
        ))}
      </ul>

      <p className="text-sm font-medium text-foreground">
        Open to everyone. No need to explain or justify why you need an alternative.
      </p>
    </section>
  );
}