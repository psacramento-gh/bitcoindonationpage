import type { Components } from "react-markdown";
import ReactMarkdown from "react-markdown";
import { PAGE_TITLE_CLASS } from "@/components/site-chrome";

const SECTION_TITLE_CLASS = "text-base font-medium tracking-tight";
const LIST_CLASS = "list-disc space-y-1 pl-5";
const LINK_CLASS = "font-medium text-primary underline-offset-4 hover:underline";

const markdownComponents: Components = {
  h1: ({ children }) => <h1 className={PAGE_TITLE_CLASS}>{children}</h1>,
  h2: ({ children }) => <h2 className={SECTION_TITLE_CLASS}>{children}</h2>,
  h3: ({ children }) => (
    <h3 className="text-sm font-medium tracking-tight">{children}</h3>
  ),
  p: ({ children }) => <p>{children}</p>,
  ul: ({ children }) => <ul className={LIST_CLASS}>{children}</ul>,
  ol: ({ children }) => <ol className="list-decimal space-y-1 pl-5">{children}</ol>,
  li: ({ children }) => <li>{children}</li>,
  strong: ({ children }) => <strong className="font-medium">{children}</strong>,
  em: ({ children }) => <em>{children}</em>,
  code: ({ children }) => (
    <code className="rounded bg-muted px-1 py-0.5 text-[0.9em]">{children}</code>
  ),
  a: ({ href, children }) => (
    <a
      href={href}
      className={LINK_CLASS}
      {...(href?.startsWith("http")
        ? { target: "_blank", rel: "noopener noreferrer" }
        : {})}
    >
      {children}
    </a>
  ),
};

export function LegalMarkdown({ markdown }: { markdown: string }) {
  return (
    <div className="grid gap-3 [&_h1]:mb-1 [&_h2]:mt-5 [&_h2]:mb-1 [&_h3]:mt-4">
      <ReactMarkdown components={markdownComponents}>{markdown}</ReactMarkdown>
    </div>
  );
}
