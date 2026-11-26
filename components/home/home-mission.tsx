import Link from "next/link";
import {
  APP_NAME,
  GITHUB_ISSUES_URL,
  GITHUB_REPO_URL,
  MAINTAINER_CONTACT_EMAIL,
  MAINTAINER_SITE_URL,
} from "@/lib/constants";

export function HomeMission() {
  return (
    <section id="mission" tabIndex={-1} className="grid gap-8 scroll-mt-16 outline-none">
      <div className="grid gap-3">
        <h2 className="text-2xl font-medium tracking-tight text-balance">Financial freedom. Built in the open.</h2>
        <p className="max-w-2xl text-muted-foreground text-pretty">
          We believe that everyone should have the opportunity to receive financial support, regardless of their
          circumstances or access to traditional financial services.
        </p>
        <p className="max-w-2xl text-muted-foreground text-pretty">
          {APP_NAME} is built as free and open-source software to make receiving Bitcoin donations accessible, simple
          and privacy-conscious. The project is designed to reduce unnecessary barriers, not introduce new ones.
        </p>
      </div>

      <div className="grid gap-6 rounded-2xl bg-muted/50 px-5 py-6 sm:px-8">
        <h3 className="text-lg font-medium">How the platform works</h3>
        <p className="text-sm leading-6 text-muted-foreground">
          {APP_NAME} publishes the payment information you choose to share. When someone supports you, their wallet
          sends payment directly to the destinations you configured. The service does not process, hold or confirm
          donations.
        </p>
        <p className="text-sm leading-6 text-muted-foreground">
          The project is free to use: there are no platform fees, subscriptions or paid features. It is maintained as
          public-interest, open-source software. Availability of open source does not mean the code has been
          independently audited.
        </p>
      </div>

      <div className="grid gap-4">
        <h3 className="text-lg font-medium">Community and transparency</h3>
        <ul className="grid gap-2 text-sm leading-6 text-muted-foreground">
          <li>
            <a
              href={GITHUB_REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-primary underline-offset-4 hover:underline"
            >
              View source on GitHub
            </a>{" "}
            and inspect how pages are created and presented.
          </li>
          <li>
            Payment methods use openly documented Bitcoin protocols, not proprietary payment technology.
          </li>
          <li>
            Contributions, feedback, translations, documentation improvements and independent security reviews are
            welcome.
          </li>
        </ul>
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <a
            href={GITHUB_REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-medium text-primary underline-offset-4 hover:underline"
          >
            Contribute on GitHub →
          </a>
          <a
            href={GITHUB_ISSUES_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-medium text-primary underline-offset-4 hover:underline"
          >
            Share feedback (public issues) →
          </a>
          <Link href="/privacy" className="text-sm font-medium text-primary underline-offset-4 hover:underline">
            Read the privacy policy →
          </Link>
        </div>
      </div>

      <div className="grid gap-3 rounded-xl border border-border/80 p-5">
        <h3 className="text-base font-medium">Help make financial freedom more accessible</h3>
        <p className="text-sm leading-6 text-muted-foreground">
          We welcome collaboration with organizations, educators, developers and communities working to improve
          financial accessibility, privacy and independence. If you believe {APP_NAME} could help the people you
          support, we would like to hear from you.
        </p>
        <p className="text-sm text-muted-foreground">
          Partnership discussions:{" "}
          <a href={`mailto:${MAINTAINER_CONTACT_EMAIL}`} className="font-medium text-primary underline-offset-4 hover:underline">
            {MAINTAINER_CONTACT_EMAIL}
          </a>
          . For bugs and feature ideas, prefer{" "}
          <a
            href={GITHUB_ISSUES_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-primary underline-offset-4 hover:underline"
          >
            GitHub issues
          </a>{" "}
          so others can follow along. Neither channel provides emergency assistance.
        </p>
      </div>

      <div className="grid gap-2">
        <h3 className="text-base font-medium">Project maintainer</h3>
        <p className="text-sm leading-6 text-muted-foreground">
          {APP_NAME} is developed and maintained by{" "}
          <a
            href={MAINTAINER_SITE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-primary underline-offset-4 hover:underline"
          >
            pSacramento
          </a>
          , with community contributions welcome on GitHub.
        </p>
      </div>
    </section>
  );
}