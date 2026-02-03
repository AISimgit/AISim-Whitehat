import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AISim WhiteHat — AI Agent Security",
  description: "Prevent the next Moltbook. Five agents. One scan. Secure your AI agents in seconds.",
  keywords: ["AI security", "agent security", "vulnerability scanner", "secrets scanner", "API security"],
  openGraph: {
    title: "AISim WhiteHat — AI Agent Security",
    description: "Prevent the next Moltbook. Five agents. One scan.",
    url: "https://whitehat.aisim.app",
    siteName: "AISim WhiteHat",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "AISim WhiteHat — AI Agent Security",
    description: "Prevent the next Moltbook. Five agents. One scan.",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
