"use client";

import { Scene } from "@/components/home-2/Scene";
import { buildShape } from "./shapeScene";

// A ring of light behind the whole page.
export function Shape() {
  return <Scene build={buildShape} className="fixed inset-0 -z-10" />;
}
