// @ts-check
import { defineConfig, fontProviders } from "astro/config";
import tailwindcss from "@tailwindcss/vite";

// https://astro.build/config
export default defineConfig({
  // Set by the GitHub Pages workflow from actions/configure-pages, so the build
  // works for both a custom domain and https://<user>.github.io/<repo>/.
  // Local builds fall back to the production domain.
  site: process.env.SITE_URL || "https://mmayla.me",
  base: process.env.BASE_PATH || undefined,

  // Fonts are downloaded at build time and served from this site instead of Google.
  fonts: [
    {
      provider: fontProviders.google(),
      name: "Pacifico",
      cssVariable: "--font-pacifico",
      weights: [400],
      styles: ["normal"],
      subsets: ["latin"],
      fallbacks: ["cursive"],
    },
    {
      provider: fontProviders.google(),
      name: "Josefin Sans",
      cssVariable: "--font-josefin-sans",
      weights: [400],
      styles: ["normal"],
      subsets: ["latin"],
      fallbacks: ["sans-serif"],
    },
  ],

  vite: {
    plugins: [tailwindcss()],
    build: {
      // three.js's WebGLRenderer alone is ~500 kB minified (~130 kB gzipped).
      chunkSizeWarningLimit: 600,
    },
  },
});
