import { SHELL_INNER_CLASS } from "@/components/site-chrome";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return <div className={SHELL_INNER_CLASS}>{children}</div>;
}
