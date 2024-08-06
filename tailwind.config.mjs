import daisyui from "daisyui";
import typography from "@tailwindcss/typography";

/** @type {import('tailwindcss').Config} */
export default {
  content: ["./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}"],
  theme: {
    extend: {
      fontFamily: {
        unique: ["Pacifico", "cursive"],
        text: ["Josefin Sans", "sans-serif"],
      },
    },
  },
  plugins: [typography, daisyui],

  daisyui: {
    themes: [
      {
        mainTheme: {
          primary: "#f4d35e",
          secondary: "#99f7ab",
          accent: "#8a7090",
          neutral: "#fdebf3",
          "base-100": "#000000",
          // "base-100": "#1E1E2E",
          info: "#008dec",
          success: "#27e358",
          warning: "#f8af00",
          error: "#ff8985",
        },
      },
    ],
    darkTheme: "mainTheme",
    base: true,
    styled: true,
    utils: true,
  },
};
