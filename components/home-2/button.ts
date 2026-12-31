const looks = {
  solid: "bg-text text-night hover:bg-ice",
  outline: "ring-1 ring-paper/45 ring-inset hover:bg-text hover:text-night",
  plain: "draw-line",
};

export const button = (look: keyof typeof looks) =>
  `inline-flex min-h-11 cursor-pointer items-center gap-2 px-6 py-4 text-small font-medium whitespace-nowrap transition duration-200 motion-safe:active:scale-96 ${looks[look]}`;
