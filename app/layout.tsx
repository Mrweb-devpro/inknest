import type { Metadata, Viewport } from "next";
import "./globals.css";
import Providers from "@/components/Providers";

import { Fraunces, Inter, JetBrains_Mono } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-serif",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  manifest: "/manifest.webmanifest",
  title: "InkNest — Personal Notes",

  description:
    "InkNest is a calm, offline-first personal notebook with a premium writing experience, folder organization, and instant search.",
  authors: [{ name: "InkNest" }],
  icons: {
    icon: "/favicon.ico",
  },
  openGraph: {
    title: "InkNest — A calmer notebook",
    description:
      "A calm, offline-first personal notebook. Write, organize, and think without distraction.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
  },
  appleWebApp: {
    capable: true,
    title: "InkNest",
    statusBarStyle: "default",
  },
};

export const viewport: Viewport = {
  themeColor: "#33503E",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${fraunces.variable} ${mono.variable}`}
    >
      <body>
        <Providers>
          {children}

          <Toaster
            position="top-center"
            theme="light"
            toastOptions={{
              style: {
                background: "var(--card)",
                border: "1px solid var(--border)",
                color: "var(--ink)",
                fontFamily: "var(--font-sans)",
              },
            }}
          />
        </Providers>
      </body>
    </html>
  );
}
