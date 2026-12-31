import { Attacks } from "@/components/home-2/Attacks";
import { CoffeeFloat } from "@/components/home-2/CoffeeFloat";
import { Fit } from "@/components/home-2/Fit";
import { Footer } from "@/components/home-2/Footer";
import { Header } from "@/components/home-2/Header";
import { Hero } from "@/components/home-2/Hero";
import { Questions } from "@/components/home-2/Questions";
import { ReadAndCheck } from "@/components/home-2/ReadAndCheck";
import { Shape } from "@/components/home-2/Shape";
import { SmoothScroll } from "@/components/home-2/SmoothScroll";
import { Sponsors } from "@/components/home-2/Sponsors";
import { Start } from "@/components/home-2/Start";

export default function Home() {
  return (
    <div className="relative isolate overflow-x-clip">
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
