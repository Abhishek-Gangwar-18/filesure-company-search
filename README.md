# Filesure Company Search

A responsive, browser-based directory for finding company records by registered name, previous name, or company registration number. Search results can be refined by registered state and company status.

The app loads a 600-record demonstration CSV directly in the browser. It does not require an API, server, or database.

## Live demo

[Open Filesure Company Search](https://filesure-company-search-navy.vercel.app/)

## Features

- **Flexible company search:** typo-tolerant name search, exact current- and previous-name matching, and direct registration-number matching.
- **Useful match context:** results indicate whether a match came from a company number, current name, previous name, or a similar name. Matching text is highlighted where available.
- **Filters:** narrow results by registered state and company status, or reset filters.
- **Numbered pagination:** browse 20 results per page with responsive page controls.
- **Company details:** view the company number, previous name (when available), state, incorporation date, status, and paid-up capital.
- **Input and data feedback:** loading and error states, a message for overlong queries, and a count of invalid CSV rows skipped during loading.
- **Accessible, responsive interface:** semantic controls, keyboard focus styles, a skip link, and layouts for small and large screens.

## Technology

- React 19 and TypeScript
- Vite 6
- Tailwind CSS 4
- Fuse.js for fuzzy name matching
- Papa Parse for CSV parsing
- Vitest for tests
- pnpm

## Requirements

- Node.js 20.19+ or 22.12+
- pnpm 10+

## Run locally

```bash
pnpm install
pnpm dev
```

Open the local URL printed by Vite.

## Quality checks and preview

```bash
pnpm test
pnpm build
pnpm preview
```

`pnpm build` runs the TypeScript project build before creating the production bundle in `dist/`. `pnpm preview` serves that bundle locally.

## Company dataset

The source data is [`public/data/companies.csv`](public/data/companies.csv). Vite serves it as a static asset, and the app fetches and parses it in the browser. The CSV header is:

```text
company_number,name,old_name,state,incorporated,status,paid_up_capital_inr
```

The parser expects these fields:

| Field | Description |
| --- | --- |
| `company_number` | Company registration number |
| `name` | Current registered company name |
| `old_name` | Previous name, if available |
| `state` | Registered state |
| `incorporated` | Incorporation date in `YYYY-MM-DD` format |
| `status` | Company status |
| `paid_up_capital_inr` | Paid-up capital in Indian rupees |

Supported statuses are `Active`, `Amalgamated`, `Strike Off`, and `Under Liquidation`. Duplicate headers make the dataset invalid. Rows with malformed CSV fields or invalid required values are skipped; duplicate company numbers are also skipped.

The included records are for demonstration. Verify important company information against authoritative sources before relying on it.

## Deploy to GitHub Pages

The [GitHub Actions workflow](.github/workflows/deploy.yml) builds and deploys the site to GitHub Pages when changes are pushed to `main`. It installs dependencies from the lockfile, runs the test suite, builds with the repository base path, and publishes `dist/`.

To enable deployment, configure the repository’s **Settings → Pages → Build and deployment** source as **GitHub Actions**. The workflow can also be started manually from the Actions tab.

## Project structure

```text
public/
  data/companies.csv       Demo company dataset
src/
  components/              Search, filters, cards, badges, and pagination UI
  hooks/useCompanies.ts   Dataset loading and search-index setup
  lib/                     CSV parsing, search, filters, and focused tests
  types/company.ts         Company and search-result types
  utils/                   Display formatting helpers
  App.tsx                  Page state and result composition
  index.css                Global styles and accessibility helpers
.github/workflows/
  deploy.yml               GitHub Pages build and deployment
```
