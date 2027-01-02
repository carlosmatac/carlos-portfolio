import "./globals.css";
import type { Metadata } from "next";
import { GeistMono } from "geist/font/mono";
import { GeistSans } from "geist/font/sans";
import { Inter_Tight } from "next/font/google";
import JourneyHost from "@/components/journey/JourneyHost";
import { site } from "@/content/site";
/** Geist sets the editorial pages and the journey; Inter Tight is the fallback of everything else. */
const display = Inter_Tight({ subsets: ["latin"], variable: "--font-display", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL("https://www.carlosmatac.com"),
  title: "Carlos Mata",
  description:
    "Carlos Mata, creative director and software engineer in Madrid. Selected work in web, product and AI film.",
  icons: {
    icon: "/brand/logo-c.svg",
  },
  openGraph: {
    title: site.name,
    description: "Creative director and software engineer in Madrid.",
    type: "website",
  },
  // The picture is opengraph-image.jpg, beside this file; every page inherits it.
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${GeistSans.variable} ${GeistMono.variable}`}>
      <body>
        {children}
        <JourneyHost />
      </body>
    </html>
  );
}
