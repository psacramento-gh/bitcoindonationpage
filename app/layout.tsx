import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { headers } from "next/headers";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { AdaptiveSiteFooter, AdaptiveSiteHeader } from "@/components/adaptive-site-chrome";
import { HashSectionFocus } from "@/components/hash-section-focus";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { APP_NAME } from "@/lib/constants";
import { CANONICAL_SITE_URL } from "@/lib/site-metadata";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(CANONICAL_SITE_URL),
  title: {
    default: APP_NAME,
    template: `%s · ${APP_NAME}`,
  },
  description:
    "Create a free, open-source Bitcoin donation page using Lightning Address, BOLT12, Silent Payments and BIP47. No personal-data signup or platform fees. Donations go directly to your wallet.",
  openGraph: {
    type: "website",
    siteName: APP_NAME,
  },
  twitter: {
    card: "summary_large_image",
  },
};

export const viewport: Viewport = {
  themeColor: "#C93400",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const embed = (await headers()).get("x-bdp-embed") === "1";
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} scroll-smooth motion-reduce:scroll-auto antialiased`}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <body className={embed ? "min-h-0" : "flex min-h-dvh flex-col"}>
        <ThemeProvider>
          <TooltipProvider>
            {embed ? null : <HashSectionFocus />}
            {embed ? null : <AdaptiveSiteHeader />}
            <main className={embed ? "px-3 py-3" : "flex-1 py-10"}>{children}</main>
            {embed ? null : <AdaptiveSiteFooter />}
            <Toaster />
          </TooltipProvider>
        </ThemeProvider>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
