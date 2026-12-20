# Mohamed Mayla

My personal website: a minimal landing page over an animated three.js star field.

**[mmayla.me](https://mmayla.me)**

[![Screenshot of mmayla.me: my name over a black star field, with GitHub and LinkedIn links](.github/screenshot.png)](https://mmayla.me)

## Highlights

- **Static and light:** built with Astro and no client-side framework. The only JavaScript sent to the browser is the star field.
- **No third-party requests:** fonts are downloaded at build time and served from the site itself.
- **Careful animation:** the star field shares one geometry across all stars, renders sharply on high-DPI screens, keeps the same speed on any refresh rate, and stays still for visitors who prefer reduced motion.
- **Accessible:** icon links have proper labels, and ESLint runs Astro's accessibility rules.
- **Checked and deployed by CI:** every push to `main` is linted, type-checked, built and published to GitHub Pages. The workflow's actions are pinned to commit SHAs.

## Tech stack

[Astro](https://astro.build) · [Tailwind CSS](https://tailwindcss.com) · [daisyUI](https://daisyui.com) · [three.js](https://threejs.org) · TypeScript · GitHub Actions and GitHub Pages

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
│   ├── Layout.astro       # Page shell: fonts, favicons, global styles
│   ├── StartField.astro   # three.js star field
│   ├── IconLink.astro     # Labelled icon link
│   ├── GithubLogo.astro
│   └── LinkedinLogo.astro
├── pages/
│   └── index.astro        # Home page
└── styles/
    └── global.css         # Tailwind, daisyUI and the site theme
```

## License

This repository has no license. The code is public for reference, but all rights are reserved: please don't copy or reuse it, or the site's design and content, without permission.
