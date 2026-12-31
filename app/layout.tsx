import type { Metadata } from "next";
import { DM_Sans } from "next/font/google";
import type { ReactNode } from "react";
import { JsonLd } from "@/components/JsonLd";
import { site } from "@/lib/site";
import "./globals.css";

const sans = DM_Sans({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-dm-sans",
});

// Passed explicitly: a page's own openGraph replaces the inherited share image.
const images = [
  {
    url: "/opengraph-image.png",
    width: 1200,
    height: 630,
    alt: site.title,
    type: "image/png",
  },
];

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.title, template: `%s - ${site.name}` },
  description: site.description,
  applicationName: site.name,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    siteName: site.name,
    title: site.title,
    description: site.description,
    images,
  },
  twitter: {
    card: "summary_large_image",
    title: site.title,
    description: site.description,
    images,
  },
};

export default function HomeLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={sans.variable}>
      <body>
        <JsonLd />
        {children}
      </body>
    </html>
  );
}
