import { CreateWizard } from "@/components/create-wizard";
import { SHELL_INNER_CLASS } from "@/components/site-chrome";
import { currentAppBaseUrl } from "@/lib/http";
import { getCurrentLegalVersions } from "@/lib/legal/queries";
import { generatePublicCode } from "@/lib/slugs";
import { publicPageMetadata } from "@/lib/site-metadata";

export const dynamic = "force-dynamic";

export const metadata = publicPageMetadata({
  title: "Create a donation page",
  description: "Create a privacy-conscious Bitcoin donation page without an account.",
  pathname: "/create",
});

export default async function CreatePage() {
  const initialPublicCode = generatePublicCode();
  const [baseUrl, versions] = await Promise.all([
    currentAppBaseUrl(),
    getCurrentLegalVersions(),
  ]);
  return (
    <div className={SHELL_INNER_CLASS}>
      <CreateWizard
        baseUrl={baseUrl}
        initialPublicCode={initialPublicCode}
        termsVersion={versions.termsVersion}
        privacyVersion={versions.privacyVersion}
      />
    </div>
  );
}
