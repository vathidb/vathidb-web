import type { NextConfig } from "next";

const config: NextConfig = {
  poweredByHeader: false,
  turbopack: { root: import.meta.dirname },
  // The old page addresses now lead to the home page.
  redirects: async () =>
    ["/home", "/home-2"].map((source) => ({ source, destination: "/", permanent: true })),
};

export default config;
