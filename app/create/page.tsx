import type { Metadata } from "next";
import { CreateWizard } from "@/components/create-wizard";

export const metadata: Metadata = {
  title: "Create a donation page",
  description: "Create a privacy-conscious Bitcoin donation page without an account.",
};

export default function CreatePage() {
  return <CreateWizard />;
}
