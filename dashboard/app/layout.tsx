import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'AISim Whitehat - AI Security Scanner',
  description: 'AI-powered security scanning with 5 specialized agents',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="font-mono antialiased">{children}</body>
    </html>
  );
}
