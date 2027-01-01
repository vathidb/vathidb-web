import type { Metadata } from "next";
import { Attacks } from "@/components/Attacks";
import { CoffeeFloat } from "@/components/CoffeeFloat";
import { Fit } from "@/components/Fit";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { homeData, JsonLd } from "@/components/JsonLd";
import { Questions } from "@/components/Questions";
import { ReadAndCheck } from "@/components/ReadAndCheck";
import { Shape } from "@/components/Shape";
import { SmoothScroll } from "@/components/SmoothScroll";
import { Sponsors } from "@/components/Sponsors";
import { Start } from "@/components/Start";
import { shareBase, site } from "@/lib/site";

// The homepage's own canonical; every other page sets its own.
export const metadata: Metadata = {
  alternates: { canonical: `${site.url}/` },
  openGraph: {
    ...shareBase,
    type: "website",
    url: `${site.url}/`,
    title: site.title,
    description: site.description,
  },
};

export default function Home() {
  return (
    <div className="relative isolate overflow-x-clip">
      <JsonLd items={homeData} />
      <SmoothScroll />
      <Shape />
      <Header />
      <main className="grid grid-cols-1 gap-25 md:gap-50">
        <Hero />
        <ReadAndCheck />
        <Attacks />
        <Fit />
        <Start />
        <Questions />
        <Sponsors />
      </main>
      <Footer />
      <CoffeeFloat />
    </div>
  );
}
