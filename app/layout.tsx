import type { Metadata } from "next";
import { Russo_One, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const russoOne = Russo_One({
  weight: "400",
  subsets: ["latin", "cyrillic"],
  variable: "--font-display",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "JANBO//DEBUGMIND — Platform for the Engineering Mind",
  description: "Train one skill: read code → understand logic → find the bug → fix it.",
  keywords: ["debugging", "coding", "training", "developer", "kyrgyzstan"],
  openGraph: {
    title: "JANBO//DEBUGMIND",
    description: "Platform for the Engineering Mind",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${russoOne.variable} ${jetbrainsMono.variable} h-full`}>
      <body className="min-h-full antialiased">{children}</body>
    </html>
  );
}
