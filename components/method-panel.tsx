"use client";

import { Collapsible } from "@base-ui/react/collapsible";

const PANEL_CLASS =
  "h-(--collapsible-panel-height) overflow-hidden opacity-100 transition-[height,opacity] duration-200 ease-[var(--ease-out)] motion-reduce:transition-opacity motion-reduce:duration-150 data-ending-style:h-0 data-ending-style:opacity-0 data-starting-style:h-0 data-starting-style:opacity-0 [&[hidden]:not([hidden='until-found'])]:hidden";

export function MethodPanel({
  open,
  children,
}: {
  open: boolean;
  children: React.ReactNode;
}) {
  return (
    <Collapsible.Root open={open}>
      <Collapsible.Panel className={PANEL_CLASS}>
        <div className="grid gap-4 pt-4">{children}</div>
      </Collapsible.Panel>
    </Collapsible.Root>
  );
}
