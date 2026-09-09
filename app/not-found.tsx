import Link from "next/link";
import { PAGE_TITLE_CLASS, SHELL_INNER_CLASS } from "@/components/site-chrome";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className={`${SHELL_INNER_CLASS} grid gap-4`}>
      <h1 className={PAGE_TITLE_CLASS}>Page not found</h1>
      <p className="text-muted-foreground">That page does not exist.</p>
      <Button nativeButton={false} render={<Link href="/" />} className="h-11 w-fit">
        Back to home
      </Button>
    </div>
  );
}
