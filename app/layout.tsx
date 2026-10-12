import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { headers } from "next/headers";
import { Analytics } from "@vercel/analytics/next";
import { AdaptiveSiteFooter, AdaptiveSiteHeader } from "@/components/adaptive-site-chrome";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { APP_NAME } from "@/lib/constants";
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
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL || process.env.APP_URL || "http://localhost:3000"
  ),
  title: {
    default: APP_NAME,
    template: `%s · ${APP_NAME}`,
  },
  description:
    "Create a free, open-source Bitcoin donation page using Lightning Address, BOLT12, Silent Payments and BIP47. No personal-data signup or platform fees. Donations go directly to your wallet.",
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
      className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      suppressHydrationWarning
    >
      <body className={embed ? "min-h-0" : "flex min-h-dvh flex-col"}>
        <ThemeProvider>
          <TooltipProvider>
            {embed ? null : <AdaptiveSiteHeader />}
            <main className={embed ? "px-3 py-3" : "flex-1 py-10"}>{children}</main>
            {embed ? null : <AdaptiveSiteFooter />}
            <Toaster />
          </TooltipProvider>
        </ThemeProvider>
        <Analytics />
      </body>
    </html>
  );
}
