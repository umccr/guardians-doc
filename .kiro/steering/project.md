# Project Guidance

This file provides guidance when working with code in this repository.

## Commands

```bash
bun install        # Install dependencies
bun run dev        # Start local dev server at localhost:4321
bun run build      # Build production site to ./dist/
bun run preview    # Preview production build locally
```

## Architecture

This is an **Astro + Starlight** documentation site for CCGCM GUARDIANS.
It deploys to GitHub Pages at the custom domain `https://guardians.ccgcm.dev` (no `base` path).

### Content

All documentation lives in `src/content/docs/` as `.md` or `.mdx` files. The sidebar is manually defined in `astro.config.mjs` with explicit item paths. Content is organized into these directories:
- `stories/` — User stories that motivate the work
- `requirements/` — Requirement specs, roles and glossary
- `solution-architecture/` — arc42-style architecture pages and detailed designs
- `technology/` — Technology-specific pages (copyrite, htsget-rs, Globus, AAF, etc.)
- `guides/` — How-to guides
- `reports/` — Reports (costing, sustainability, Seqera UX, genomics TRE)

Routes are derived from file paths, unless a page sets `slug:` in its frontmatter (e.g. `requirements/0-overview.mdx` → `requirements/overview`).

### Diagramming

Two diagramming systems are in use:

1. **draw.io SVGs** — Stored in `public/diagrams/` as `.drawio.svg` files (SVGs with embedded mxfile XML).
  The `DrawioDiagram` component (`src/components/DrawioDiagram.astro`) renders them
  with **build-time layer filtering** — no client JS. Use `showLayers` or `hideLayers` props
  to control which draw.io layers are visible (layer names must match exactly). `ArchitectureFloat.astro`
  is a convenience wrapper for the main `guardians-overall.drawio.svg` diagram.

2. **LikeC4 diagrams** — The C4 model lives in `not-for-publishing/architecture/*.likec4` and is rendered
  at build time by the LikeC4 Vite plugin. Embed a view with `<LikeC4Diagram viewId="..." />`
  (see the README for details).

### Styling

Tailwind CSS v4 is used via `@tailwindcss/vite`. Starlight-Tailwind integration bridges Starlight's design tokens with Tailwind. CSS entrypoints:
- `src/styles/global.css` — layer imports for Starlight + Tailwind
- `src/styles/custom.css` — project-specific overrides

### Key integration details

- `astro.config.mjs` — Starlight config, sidebar structure, Tailwind and LikeC4 Vite plugins
- `src/content.config.ts` — Starlight docs collection schema (standard, no customization)
- `scripts/costing-data-sharing/` — Calculator that generates the costing report's tables and plots (see the README)
- `not-for-publishing/` — Drafts and notes not published as pages. Exception: the LikeC4 model in
  `not-for-publishing/architecture/` is rendered into the site's diagrams.

### Sample projects

There are some example projects in `example-projects/` that are included as source by reference in the docs. These are fully functional/runnable codebases.

- `seqera-aws-terraform/` — Terraform project that deploys a Seqera cluster on AWS
- `aai-aaf-python/` — Python Flask app demonstrating AAF/OIDC authentication
- `aai-aaf-ts/` — TypeScript/Express app demonstrating AAF/OIDC authentication
