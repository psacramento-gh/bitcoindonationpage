import { APP_NAME, GITHUB_REPO_URL } from "@/lib/constants";

const GITHUB_ISSUES_URL = `${GITHUB_REPO_URL}/issues`;
const PARTNERSHIP_EMAIL = "psacramento@proton.me";

const linkClassName = "font-medium text-primary underline-offset-4 hover:underline";

export function HomeOpenSource() {
  return (
    <section id="open-source" tabIndex={-1} className="grid gap-5 scroll-mt-16 outline-none">
      <div className="grid gap-3">
        <h2 className="text-2xl font-medium tracking-tight text-balance">Don&apos;t just take our word for it</h2>
        <p className="max-w-2xl text-muted-foreground text-pretty">
          {APP_NAME} is open source. The code that powers the service is public, so developers and researchers
          can inspect how pages are created, what information is stored and how payment information is
          presented.
        </p>
      </div>
      <div>
        <a
          href={GITHUB_REPO_URL}
          target="_blank"
          rel="noopener noreferrer"
          className={`text-sm ${linkClassName}`}
        >
          View source on GitHub →
        </a>
      </div>
      <div className="grid gap-3 rounded-xl bg-muted/60 px-4 py-4 text-sm">
        <p className="font-medium text-foreground">Help make financial freedom more accessible</p>
        <p className="leading-6 text-muted-foreground text-pretty">
          We welcome collaboration with organizations, educators, developers and communities working to
          improve financial accessibility, privacy and independence. If you believe {APP_NAME} could help
          the people you support, we would like to hear from you.
        </p>
        <p className="leading-6 text-muted-foreground text-pretty">
          Partnership discussions:{" "}
          <a href={`mailto:${PARTNERSHIP_EMAIL}`} className={linkClassName}>
            {PARTNERSHIP_EMAIL}
          </a>
          . For bugs and feature ideas, prefer{" "}
          <a href={GITHUB_ISSUES_URL} target="_blank" rel="noopener noreferrer" className={linkClassName}>
            GitHub issues
          </a>{" "}
          so others can follow along. Neither channel provides emergency assistance.
        </p>
      </div>
    </section>
  );
}