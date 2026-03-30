import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Providers } from "@/components/providers";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const isRemote = process.env.INTEGRATION_MODE === "remote";

export const metadata: Metadata = {
  title: { default: "WeeklyPlan", template: "%s | WeeklyPlan" },
  description: "Weekly Commit Module",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const bodyClass = isRemote ? "wcm-remote" : "wcm-standalone";

  return (
    <html lang="en" className={inter.variable}>
      <body className={bodyClass}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
