import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CertPlace — Certificate Coordinate Picker",
  description: "Find exact text placement coordinates for certificate automation",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
