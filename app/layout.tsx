import type { Metadata, Viewport } from "next";
import "./globals.css";

const metadataBase = new URL(
  process.env.NEXT_PUBLIC_SITE_URL?.trim() || "http://localhost:3000",
);

export const metadata: Metadata = {
  metadataBase,
  title: "RepoDNA — Tested agent context from repository history",
  description:
    "Compile repository history into evidence-linked, eval-verified context for Codex.",
  applicationName: "RepoDNA",
  keywords: ["Codex", "developer tools", "agent skills", "evals", "GitHub"],
  icons: {
    icon: "/favicon.svg",
  },
  openGraph: {
    title: "RepoDNA — Repository history, compiled for Codex",
    description:
      "Generate evidence-linked agent context and promote only the rules that survive evaluation.",
    type: "website",
    images: [{
      url: "/og.png",
      width: 1792,
      height: 1024,
      alt: "RepoDNA — tested agent context from repository history",
    }],
  },
  twitter: {
    card: "summary_large_image",
    title: "RepoDNA — Repository history, compiled for Codex",
    description:
      "Evidence-linked context. Counterfactual evals. A verified RepoDNA Pack.",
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
