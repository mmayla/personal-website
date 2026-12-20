# Mohamed Mayla — Personal Website

A single-page personal site with an animated three.js star field, built with Astro and deployed to GitHub Pages at [mmayla.me](https://mmayla.me).

## Stack

- [Astro](https://astro.build) 7: static output, no client framework
- [Tailwind CSS](https://tailwindcss.com) 4 through `@tailwindcss/vite`
- [daisyUI](https://daisyui.com) 5 for the theme and base styles
- [three.js](https://threejs.org) for the star field background
- Fonts (Pacifico, Josefin Sans) are self-hosted at build time with Astro's Fonts API

## Requirements

- Node and pnpm versions are pinned in `package.json`:
  - Node through the `volta` field
  - pnpm through `packageManager`
- With [Volta](https://volta.sh) installed, the right Node version is picked up automatically, and pnpm switches itself to the pinned version.

## Commands

| Command        | What it does                                    |
| -------------- | ----------------------------------------------- |
| `pnpm install` | Install dependencies                            |
| `pnpm dev`     | Start the dev server at `http://localhost:4321` |
| `pnpm check`   | Type-check `.astro` and `.ts` files             |
| `pnpm lint`    | Run ESLint (Astro and accessibility rules)      |
| `pnpm build`   | Type-check and build the site into `dist/`      |
| `pnpm preview` | Serve the built site locally                    |

## Project structure

```text
src/
├── components/
│   ├── Layout.astro        # HTML shell, fonts, favicons, global CSS
│   ├── StartField.astro    # three.js star field background
│   ├── IconLink.astro      # Icon link with an accessible label
│   ├── GithubLogo.astro
│   └── LinkedinLogo.astro
├── pages/
│   └── index.astro         # The home page
└── styles/
    └── global.css          # Tailwind, daisyUI plugin and the site theme
public/                     # Favicons, copied as-is
astro.config.mjs            # Fonts, Tailwind Vite plugin, site/base for Pages
```

## Theme

- Tailwind 4 has no `tailwind.config` file: the colors and fonts live in `src/styles/global.css`.
- The `@plugin "daisyui/theme"` block defines the `mainTheme` colors.
- `@theme` maps the `font-unique` and `font-text` utilities to the self-hosted fonts.
- daisyUI only loads the base styles and the `link` component. To use another component, add its name to the `include` list in `global.css`.

## Deployment

The workflow in `.github/workflows/deploy.yml` deploys the site to GitHub Pages:

- **When:** on every push to `main`, or when started manually from the Actions tab.
- **Steps:** install, lint, build, then publish `dist/`.
- **Site URL:** `actions/configure-pages` provides it, and the workflow passes it to Astro as `SITE_URL` and `BASE_PATH`. Asset paths are therefore correct both on `https://<user>.github.io/<repo>/` and on a custom domain.
- **One-time setup in the repository:** go to **Settings → Pages** and:
  - set **Source** to **GitHub Actions**
  - set **Custom domain** to `mmayla.me`
  - tick **Enforce HTTPS** once the certificate is issued

### DNS for mmayla.me

At your DNS provider, add these records for the apex domain:

- `A` records pointing to `185.199.108.153`, `185.199.109.153`, `185.199.110.153` and `185.199.111.153`
- optionally, `AAAA` records pointing to `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153` and `2606:50c0:8003::153`
- optionally, a `CNAME` record for `www` pointing to `mmayla.github.io`, so `www.mmayla.me` redirects to `mmayla.me`

Also verify `mmayla.me` in your GitHub account under **Settings → Pages → Verified domains**. Without that, someone else could point their own GitHub Pages site at the domain if your DNS keeps pointing to GitHub after this repository's Pages site is gone.
