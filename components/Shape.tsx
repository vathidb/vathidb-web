"use client";

import { Scene } from "@/components/Scene";
import { buildShape } from "./shapeScene";

// A ring of light behind the whole page.
export function Shape() {
  return <Scene build={buildShape} className="fixed inset-0 -z-10" />;
}
