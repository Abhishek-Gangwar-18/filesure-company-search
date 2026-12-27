# Filesure Company Search

A client-side company discovery interface built with React, TypeScript, Vite, Fuse.js, Tailwind CSS and pnpm.

## Requirements

- Node.js 20.19+ or 22.12+
- pnpm 10+

## Setup

```bash
pnpm install
pnpm dev
```

Open the local URL printed by Vite.

## Quality checks

```bash
pnpm test
pnpm build
pnpm preview
```

## Dataset

The supplied 600-record CSV is stored at `public/data/companies.csv` and loaded in the browser with Papa Parse. No backend or database is required.

## Deployment

Import this repository into Vercel. Use the following settings:

- Framework preset: Vite
- Build command: `pnpm build`
- Output directory: `dist`
- Install command: `pnpm install`

The application uses root-relative static asset paths and is suitable for Vercel hosting.

## Notes

This is a demonstration dataset. Confirm critical company information against authoritative sources before relying on it.
