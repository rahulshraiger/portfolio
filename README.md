# Rahul Shraiger: portfolio (redesign)

Static portfolio built with [Astro](https://astro.build), hosted free on Cloudflare Pages.
No backend, no database, no paid services.

## Run it on your computer

Needs Node.js 22 (see `.nvmrc`).

```
npm install
npm run dev
```

Then open http://localhost:4321. The dev server always runs in preview mode.

## Two kinds of build

| Command | What it does | Use it for |
|---|---|---|
| `npm run build:preview` | Shows drafts and hatched placeholders, adds `noindex`, blocks search engines | Review links only |
| `npm run build` | Production. Hides anything not approved and **fails** if any placeholder, preview note or draft copy is left | The live site |

### What stops a production build

1. **Draft copy.** Text in `src/config/copy.ts` with `approved: false`.
2. **Placeholders or preview notes** anywhere in the built pages (checked by `src/integrations/release-guard.mjs`).

### What a production build leaves out

A project only appears when **all** of these are true (see `src/lib/projects.ts`):

- `status: approved`
- `visibility` is `public`, `cleared` or `anonymised` (not `pending`)
- the `todo` list is empty
- no image has `status: placeholder`

## Where things live

```
src/config/site.ts        Public name, legal name line, title, positioning, email, links, storefront total
src/content/storefronts.yaml  Storefront library (curated 10 to 15)
src/content/archive.yaml      Creative archive pieces
src/content/projects/_template.md  Copy this to start a new case study
src/config/copy.ts        Principles, About intro, capabilities, YouTube text (each with an approved flag)
src/config/experience.ts  Experience, education, certification, open questions
src/content/projects/     One Markdown file per case study
src/assets/               Put approved images here (optimised automatically at build)
public/                   resume.pdf, favicon, social image, redirects, headers
src/styles/tokens.css     Colours, type scale, spacing, motion
```

## Filling things in gradually

Nothing here is a blocker. Every slot starts as a labelled placeholder, and you replace
them one at a time. The layout never needs to change.

- **Storefronts:** edit `src/content/storefronts.yaml`. Each entry is one storefront.
  `homepage: true` puts it on the homepage wall (up to 15). Add or remove entries freely.
- **Archive:** edit `src/content/archive.yaml`. `homepage: true` puts it in the homepage
  mosaic (up to 7).
- **Case studies:** edit the files in `src/content/projects/`.
- **Storefront total:** in `src/config/site.ts`, set `storefrontTotal.verified` to `true`
  once you've checked the count. Until then no number appears anywhere.
- **Name:** `name`, `legalName` and `nameLine` in `src/config/site.ts`.

Storefronts and archive pieces appear in production only when `status` is not
`placeholder` **and** `cleared: true`.

## Adding a real image

1. Put the file in `src/assets/` (for example `src/assets/storefronts/storefront-01.png`).
2. In the project file, change the placeholder entry:

```yaml
- label: Storefront capture 01
  status: approved-public          # or original / anonymised
  shape: phone
  src: ../../assets/storefronts/storefront-01.png
  alt: Storefront for a lifestyle creator, showing featured products and a booking button
  captured: Nov 2026
```

Real images need both `src` and `alt`, or the build stops and tells you.

Image statuses: `original` (your own work), `approved-public` (public and cleared),
`anonymised` (client details removed), `placeholder` (never ships).

## Outcomes and numbers

The `outcome` block requires a `source` for every figure. Only add numbers you have verified.

## Deploying

The live site stays on `main`. Work happens on the `redesign` branch and is previewed
on a separate Cloudflare Pages project, so the live project's settings never change
until you decide to merge.

Preview project settings: production branch `redesign`, build command
`npm run build:preview`, output directory `dist`, environment variable `NODE_VERSION=22`.

When everything is approved, the live project's build settings change to
build command `npm run build` and output directory `dist`, and `redesign` merges into `main`.

## Design lab (prototype)

`/design-lab` is an isolated art-direction prototype. It exists **only in preview builds**:
a production build generates no page there and the sitemap never lists it.

- Data: `src/content/lab-storefronts.yaml` (separate from the live storefront library)
- Screenshots: `src/assets/lab/`
- Components: `src/components/lab/`
- Colour: `src/lib/palette.ts` extracts colours from `extractFrom`, a manual `palette` wins,
  and contrast ratios are checked at build time

To swap in another storefront, add its screenshots to `src/assets/lab/` and point an
entry's `views` at them. Each entry can have any views (links, feed, shop...) per device.
