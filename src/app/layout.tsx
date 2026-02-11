import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Airt Ink Calculators",
  description:
    "Fast, accurate, and expandable calculator platform with standard and scientific modes."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
