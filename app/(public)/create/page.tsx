import { CreateWizard } from "@/components/create-wizard";
import { SHELL_INNER_CLASS } from "@/components/site-chrome";
import { publicPageMetadata } from "@/lib/site-metadata";

export const metadata = publicPageMetadata({
  title: "Create a donation page",
  description: "Create a privacy-conscious Bitcoin donation page without an account.",
  pathname: "/create",
});

export default function CreatePage() {
  return (
    <div className={SHELL_INNER_CLASS}>
      <CreateWizard />
    </div>
  );
}
