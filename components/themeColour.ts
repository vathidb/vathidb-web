import type { Three } from "./Scene";

export const themeColour = (three: Three, name: string) =>
  new three.Color(
    getComputedStyle(document.documentElement).getPropertyValue(`--color-${name}`).trim(),
  );
