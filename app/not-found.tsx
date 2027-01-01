import type { Metadata } from "next";
import { ButtonLink } from "@/components/ButtonLink";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { links } from "@/lib/links";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <div className="relative isolate overflow-x-clip">
      <Header />
      <main className="page-width pt-36 md:pt-48">
        <h1 className="text-display text-balance">This page does not exist</h1>
        <p className="mt-6 max-w-[56ch] text-lead text-pretty opacity-80">
          The address may have a typing mistake, or the page has moved. These places will get you
          back on track.
        </p>
        <div className="mt-10 flex flex-wrap gap-3">
          <ButtonLink href="/" label="Go to the home page" />
          <ButtonLink href={links.docs} label="Read the docs" look="outline" />
          <ButtonLink href={links.start} label="Quick start" look="outline" />
        </div>
      </main>
      <Footer />
    </div>
  );
}
