import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "POC Fragmented View",
  description: "Three.js fragmented view demo",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}