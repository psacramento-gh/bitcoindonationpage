import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="grid gap-4">
      <h1 className="text-2xl font-medium tracking-tight">Page not found</h1>
      <p className="text-muted-foreground">That page does not exist.</p>
      <Button nativeButton={false} render={<Link href="/" />} className="h-11 w-fit">
        Back to home
      </Button>
    </div>
  );
}
