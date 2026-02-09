import "./globals.css";
import type { ReactNode } from "react";

export const metadata = {
  title: "PROOF",
  description: "Inspection records designed to reduce disputes",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-dvh bg-white antialiased">{children}</body>
    </html>
  );
}
