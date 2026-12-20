# Mohamed Mayla

My personal website: a space-themed page where the stars gather into my name and the page scrolls like a flight through space.

**[mmayla.me](https://mmayla.me)**

[![Screenshot of mmayla.me: my name over a black star field, with GitHub and LinkedIn links](.github/screenshot.png)](https://mmayla.me)

## Highlights

- **Static and light:** built with Astro and no client-side framework. The star field is raw WebGL in one draw call, and all the page's JavaScript is about 5 KB gzipped.
- **No third-party requests:** fonts are downloaded at build time and served from the site itself.
- **Careful animation:** every visit gets its own seeded sky (`?sky=<n>` brings one back), animation pauses in background tabs, keeps the same speed on any refresh rate, and stays still for visitors who prefer reduced motion. Without WebGL or JavaScript the page still reads in full.
- **Accessible:** icon links have proper labels, and ESLint runs Astro's accessibility rules.
- **Checked and deployed by CI:** every push to `main` is linted, type-checked, built and published to GitHub Pages. The workflow's actions are pinned to commit SHAs.

## Tech stack

[Astro](https://astro.build) · [Tailwind CSS](https://tailwindcss.com) · [daisyUI](https://daisyui.com) · WebGL · TypeScript · GitHub Actions and GitHub Pages

## Running locally

You need Node and pnpm. Their versions are pinned in `package.json`; with [Volta](https://volta.sh) installed, they're picked up automatically.

```sh
pnpm install
pnpm dev      # http://localhost:4321
```

| Command        | What it does                                |
| -------------- | ------------------------------------------- |
| `pnpm dev`     | Start the dev server                        |
| `pnpm lint`    | Run ESLint                                  |
| `pnpm check`   | Type-check `.astro` and `.ts` files         |
| `pnpm build`   | Type-check and build the site into `dist/`  |
| `pnpm preview` | Serve the built site                        |

## Project structure

```text
src/
├── components/
│   ├── Layout.astro          # Page shell: fonts, favicons, global styles
│   ├── Sky.astro             # Star field canvas and the HUD over it
│   ├── Constellations.astro  # Interactive star maps of field notes
│   ├── Transmission.astro    # Contact section with LinkedIn and GitHub
│   ├── GithubLogo.astro
│   └── LinkedinLogo.astro
├── data/
│   └── content.ts            # Tagline, principles and field notes
├── pages/
│   └── index.astro           # Home page
├── scripts/
│   └── sky.ts                # The WebGL star engine
└── styles/
    └── global.css            # Tailwind, daisyUI and the site theme
```

## License

This repository has no license. The code is public for reference, but all rights are reserved: please don't copy or reuse it, or the site's design and content, without permission.
