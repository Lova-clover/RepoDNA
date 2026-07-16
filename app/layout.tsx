import type { Metadata, Viewport } from "next";
import "./globals.css";

const metadataBase = new URL(
  process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://repodna-build-week-2026.woeg0219.chatgpt.site",
);

export const metadata: Metadata = {
  metadataBase,
  title: "RepoDNA — Tested agent context from repository history",
  description: "Compile repository history into evidence-linked Codex context, with a reproducible fixture demonstrating eval-based promotion.",
  applicationName: "RepoDNA",
  keywords: ["Codex", "developer tools", "agent skills", "evals", "GitHub"],
  icons: {
    icon: "/favicon.svg",
  },
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "RepoDNA — Repository history, compiled for Codex",
    description: "Generate evidence-linked agent context and inspect a reproducible counterfactual promotion-gate fixture.",
    type: "website",
    url: "/",
    images: [{
      url: "/og.png",
      width: 1672,
      height: 941,
      alt: "RepoDNA — tested agent context from repository history",
    }],
  },
  twitter: {
    card: "summary_large_image",
    title: "RepoDNA — Repository history, compiled for Codex",
    description: "Evidence-linked context, plus a reproducible counterfactual evaluation fixture.",
    images: ["/og.png"],
  },
};

export const viewport: Viewport = {
  colorScheme: "dark",
  themeColor: "#0a0c0b",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
