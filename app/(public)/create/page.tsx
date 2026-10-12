import type { Metadata } from "next";
import { CreateWizard } from "@/components/create-wizard";
import { SHELL_INNER_CLASS } from "@/components/site-chrome";

export const metadata: Metadata = {
  title: "Create a donation page",
  description: "Create a privacy-conscious Bitcoin donation page without an account.",
};

export default function CreatePage() {
  return (
    <div className={SHELL_INNER_CLASS}>
      <CreateWizard />
    </div>
  );
}
