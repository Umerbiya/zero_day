import type { ReactNode } from "react";
import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Inter, JetBrains_Mono, Noto_Sans_Ethiopic, Noto_Serif_Ethiopic } from "next/font/google";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["300", "400"],
  style: ["normal", "italic"],
  display: "swap",
});
const inter = Inter({ variable: "--font-inter", subsets: ["latin"], display: "swap" });
const mono = JetBrains_Mono({ variable: "--font-mono-face", subsets: ["latin"], display: "swap" });
const serifAm = Noto_Serif_Ethiopic({
  variable: "--font-serif-am",
  subsets: ["ethiopic"],
  weight: ["300", "400", "600"],
  display: "swap",
  preload: false,
});
const sansAm = Noto_Sans_Ethiopic({
  variable: "--font-sans-am",
  subsets: ["ethiopic"],
  weight: ["300", "400", "500"],
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  title: "ZEMEN — Carbon Fiber Architectural Doors, Addis Ababa",
  description:
    "Aerospace carbon fiber pivot and hinged architectural doors for luxury villas, diplomatic residences, penthouses and flagship towers in Addis Ababa and across Ethiopia. Configure yours in 3D.",
  openGraph: {
    title: "ZEMEN — Engineered for Eternity",
    description: "Luxury carbon fiber architectural doors, crafted for Ethiopia. Configure in 3D, book a showroom visit.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#0A0A0C",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${inter.variable} ${mono.variable} ${serifAm.variable} ${sansAm.variable}`}
    >
      <body className="min-h-dvh bg-obsidian font-sans text-alabaster">{children}</body>
    </html>
  );
}
