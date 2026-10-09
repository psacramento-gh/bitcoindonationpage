import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { headers } from "next/headers";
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
  title: {
    default: APP_NAME,
    template: `%s · ${APP_NAME}`,
  },
  description:
    "Create a simple Bitcoin donation page with Lightning and privacy-conscious payment methods. No account. No custody.",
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
      </body>
    </html>
  );
}
