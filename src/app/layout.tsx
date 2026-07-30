import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { QueryProvider } from "@/components/providers/query-provider";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { CinematicIntro } from "@/components/intro/cinematic-intro";
import { AppShell } from "@/components/layout/app-shell";

export const metadata: Metadata = {
  title: "StreamVerse — Watch. Create. Belong.",
  description:
    "StreamVerse is an enterprise-grade video streaming platform inspired by YouTube — upload, watch, live stream and grow your channel.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className="bg-[var(--sv-bg)] text-[var(--sv-text)] antialiased" suppressHydrationWarning>
        <ThemeProvider>
          <QueryProvider>
            <CinematicIntro />
            <AppShell>{children}</AppShell>
          </QueryProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
