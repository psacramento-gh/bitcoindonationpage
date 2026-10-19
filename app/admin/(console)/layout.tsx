import { redirect } from "next/navigation";
import Link from "next/link";
import { AdminLogoutButton } from "@/components/admin-logout-button";
import { isAdminAuthenticated } from "@/lib/admin-session";

export default async function AdminConsoleLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (!(await isAdminAuthenticated())) redirect("/admin/login");
  return (
    <div className="grid gap-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-4">
          <Link href="/admin" className="text-sm font-medium tracking-tight">
            Admin
          </Link>
          <Link
            href="/admin/reports"
            className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
          >
            Reports
          </Link>
          <Link
            href="/admin/legal"
            className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
          >
            Legal
          </Link>
        </div>
        <AdminLogoutButton />
      </div>
      {children}
    </div>
  );
}
