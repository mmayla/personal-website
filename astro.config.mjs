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
      name: "Unbounded",
      cssVariable: "--font-unbounded",
      weights: [700],
      styles: ["normal"],
      subsets: ["latin"],
      fallbacks: ["sans-serif"],
    },
    {
      provider: fontProviders.google(),
      name: "Space Grotesk",
      cssVariable: "--font-space-grotesk",
      weights: [400, 700],
      styles: ["normal"],
      subsets: ["latin"],
      fallbacks: ["sans-serif"],
    },
    {
      provider: fontProviders.google(),
      name: "JetBrains Mono",
      cssVariable: "--font-jetbrains-mono",
      weights: [400],
      styles: ["normal"],
      subsets: ["latin"],
      fallbacks: ["monospace"],
    },
  ],

  vite: {
    plugins: [tailwindcss()],
  },
});
