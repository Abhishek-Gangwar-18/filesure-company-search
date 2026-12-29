# Filesure Company Search

A fast, browser-based search over company registration records. It finds a company even when the name is misspelled, when it is searched by a previous name, or when only part of the registration number is known, and it shows enough on each result to tell near-identical companies apart.

**[Open the live demo](https://filesure-company-search-navy.vercel.app/)**

![Filesure Company Search](docs/desktop.png)

## What it does

People rarely type a company's name the way it is registered. The search is built around that.

- **Name, previous name, or registration number.** One box covers all three.
- **Typo tolerance.** "Chandka Textiles" finds "Chandika Textiles". An extra or missing letter still resolves.
- **Partial registration numbers.** `U6324` is enough to find `U63241UP2023PTC100000`, in any case, with or without spaces and dashes.
- **Typos inside a registration number.** `U63241UPX023PTC100000` still finds the company.
- **No junk on short queries.** Below four characters the search needs a real substring hit, so `abc` returns nothing instead of pulling back dozens of unrelated companies.
- **Results you can tell apart.** 132 company names appear more than once in the dataset, so every card carries the registration number, state, incorporation date, status and paid-up capital.
- **Match reasons.** Each card says whether it matched on the current name, a previous name, a similar name or the registration number, and highlights the characters that matched.
- **Filters.** Narrow by registered state and company status, and stack them on top of a search.
- **Honest empty and error states.** No match explains what to try next. A query with no letters or digits gets its own message instead of a misleading "no companies found". An overlong query says so instead of failing silently. Malformed CSV rows are skipped and counted rather than breaking the page.
- **Responsive and keyboard accessible.** Works at 360px, has a skip link, visible focus styles and a live results region for screen readers.

## Screenshots

| Search results, three companies with the same name | No matches |
| --- | --- |
| ![Search results](docs/search.png) | ![Empty state](docs/empty.png) |

<img src="docs/mobile.png" alt="Mobile layout at 430px" width="300">

## How the search works

The interesting part of this project is the matching order in `src/lib/search.ts`. It runs in five steps and stops as early as it honestly can.

1. **Normalise the query.** Unicode NFKC, trim, collapse internal whitespace, then reject anything empty, longer than 300 characters, or containing no letters or digits. Without that last guard a query like `@@@` normalises to an empty string and matches every record.
2. **Exact tiers, in order.** Registration number first, then an exact current-name match, then an exact previous-name match, comparing on a normalised form with punctuation and spacing removed. A hit here returns immediately, so a precise query is never diluted by fuzzy noise. A partial number needs at least five characters before it is treated as a number, so `U6324` works and a stray digit does not match the whole directory.
3. **Short queries skip fuzzy matching.** Under four characters Fuse is far too permissive: `abc` matched 51 of the 600 records and `plc` matched 16, all of them unrelated, all labelled as current-name matches. Below four characters the search now requires a plain substring hit on the current or previous name and returns nothing otherwise.
4. **Fuzzy matching.** Fuse.js over `name` (weight 0.58), `old_name` (0.32) and `company_number` (0.45), threshold 0.36, location-independent. The number key is what lets a typo inside a long registration number still resolve. A result that matched only on the number is dropped unless the query contains a digit and is at least five characters, so a name search can never be dragged in by a number.
5. **Rank and cut.** Sort by score, then keep only results within 0.3 of the best score. This is a relative margin rather than a fixed cutoff on purpose. Real typo matches score high (`Chandka Textiles` hits its target at 0.448), so any fixed threshold low enough to cut the noise also throws away the typo tolerance the tool exists for.

Filters are applied after matching, and the list is paginated at 20 per page.

## Tests

```bash
pnpm test
```

44 tests, all passing, covering the parts where behaviour is easy to get wrong:

- matching by registration number, by partial number from five characters up, and by previous name
- a typo inside a registration number, a transposed pair of digits, and lower case numbers
- that an exact name returns its exact records without weak fuzzy noise
- that a misspelled full name still resolves through Fuse
- that short queries match by substring only, and that a one-character query returns nothing
- that repeated and leading whitespace produce the same result as a single space
- that empty, punctuation-only and overlong queries return nothing
- CSV parsing: extra fields, missing required values, duplicate numbers, duplicate headers, header-only files

## Tech

- React 19 and TypeScript
- Vite 6
- Tailwind CSS 4
- Fuse.js for fuzzy matching
- Papa Parse for CSV parsing
- Vitest for tests
- pnpm

No backend, no database, no API keys. The dataset is bundled and parsed in the browser.

## Run locally

```bash
pnpm install
pnpm dev
```

Requires Node 20.19+ or 22.12+ and pnpm 10+.

To check a production build:

```bash
pnpm test
pnpm build
pnpm preview
```

## Dataset

The source data is [`public/data/companies.csv`](public/data/companies.csv): 600 demonstration company records with the columns below. Vite serves it as a static asset and the app parses it in the browser.

```text
company_number,name,old_name,state,incorporated,status,paid_up_capital_inr
```

| Field | Description |
| --- | --- |
| `company_number` | Company registration number |
| `name` | Current registered company name |
| `old_name` | Previous name, if available |
| `state` | Registered state |
| `incorporated` | Incorporation date, `YYYY-MM-DD` |
| `status` | `Active`, `Amalgamated`, `Strike Off` or `Under Liquidation` |
| `paid_up_capital_inr` | Paid-up capital in Indian rupees |

Rows with malformed fields or invalid required values are skipped and counted, and the count is shown to the user rather than hidden. The records are for demonstration; verify important company information against authoritative sources before relying on it.

## Project structure

```text
public/
  data/companies.csv       Demonstration dataset
src/
  components/              Search bar, filters, result cards, badges, pagination, empty state
  hooks/useCompanies.ts    Loads the dataset and builds the search index
  lib/companies.ts         CSV fetch, parse, validate, skip bad rows
  lib/search.ts            Query normalisation, exact tiers, fuzzy matching, ranking
  lib/filters.ts           State and status filtering
  types/company.ts         Company and search-result types
  utils/formatters.ts      Currency and date formatting
  App.tsx                  Page state and result composition
docs/                      Screenshots used in this README
ai-chats/                  The ChatGPT conversation used while building this
```

## What I would do next

- Move the index and matching to a server endpoint once the dataset outgrows a few thousand rows, so the browser is not downloading the whole file.
- Put the query and filters in the URL, so a search can be shared or bookmarked.
- Add end-to-end tests with Playwright for the search and filter flows.
