# Filesure Company Search

A zero-backend, client-side Indian corporate directory and typo-tolerant company search application built with **React**, **TypeScript**, **Vite**, **Tailwind CSS**, **Fuse.js**, and **Papa Parse**.

The application bundles a 600-record corporate CSV dataset directly into the static client build and provides instant fuzzy search, duplicate-name disambiguation, multi-facet filtering, side-by-side company comparison, and CSV export.

## Features

- **Multi-Tier Typo-Tolerant Search**: Searches across current company names (`name`), previous company names (`old_name`), and registration numbers (`company_number`) using Fuse.js, Damerau-Levenshtein matching, and ranked match tiers with live autocomplete and highlighted matches.
- **Corporate Suffix & Punctuation Normalization**: Handles case differences, repeated whitespace, punctuation (`()`, `-`, `/`, `.`, `&` ↔ `and`), and common Indian corporate suffixes and suffix typos (`Pvt Ltd` / `Pvt Ldt` ↔ `Private Limited`, `Ltd` ↔ `Limited`, `Co` ↔ `Company`).
- **Duplicate-Name Disambiguation**: Preserves all 600 CSV records without deduplication and distinguishes companies sharing the same name by registration number, state, incorporation date, status, and paid-up capital (INR).
- **Dynamic Filtering, Sorting & Views**:
  - Filter by registered **State** and **Company Status** with contextual counts.
  - Sort by **Relevance**, **Paid-up Capital** (high/low), **Incorporation Date** (newest/oldest), or **Name** (A–Z).
  - Switch between **List**, **Grid**, and **Table** layouts (persisted in `localStorage`).
- **Side-by-Side Company Comparison**: Pin up to 3 companies to compare their registration numbers, statuses, states, incorporation dates, previous names, and paid-up capital side by side.
- **Details Drawer & CSV Export**: Inspect full company attributes in an accessible details modal/drawer with one-click registration number copy, or export filtered results to an RFC-4180 CSV file.
- **Keyboard Navigation**: Jump to search (`/`), navigate suggestions and results (`↑` / `↓`), open details (`Enter`), dismiss (`Esc`), or open the shortcuts guide (`?`).

## Tech Stack

- **UI & Framework**: React 19, TypeScript, Vite
- **Styling & Icons**: Tailwind CSS v4, Lucide React
- **Search & Data**: Fuse.js, Papa Parse

## Project Structure

```text
├── src/
│   ├── components/   # Search UI, filters, list/grid/table views, details & compare modals
│   ├── data/         # Bundled corporate dataset (companies.csv)
│   ├── hooks/        # Search, filter, sort, pagination, and pin state (useCompanySearch.ts)
│   ├── lib/          # CSV parser, search/ranking engine, formatters, highlighter, CSV export
│   └── types/        # TypeScript interfaces for company records and search results
└── tests/
    └── validate.ts   # Dataset integrity, search ranking, sorting, and CSV export tests
```

## Local Setup

```bash
npm install
npm run dev
```

The application will run locally at `http://localhost:3000`.

## Validation & Build

Run the dataset and search validation suite:

```bash
npx tsx tests/validate.ts
```

Run TypeScript type-checking and build for production:

```bash
npm run lint
npm run build
```

The production bundle is emitted to `dist/` with the CSV dataset bundled directly into the client build.

## Deployment

### Vercel

1. Push the repository to GitHub, GitLab, or Bitbucket.
2. Import the project in [Vercel](https://vercel.com/new).
3. Keep the default Vite settings:
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. Click **Deploy**.

### Netlify

1. Push the repository to GitHub, GitLab, or Bitbucket.
2. Select **Add new site → Import an existing project** in [Netlify](https://app.netlify.com/).
3. Configure build settings:
   - **Build command**: `npm run build`
   - **Publish directory**: `dist`
4. Click **Deploy site**.

### GitHub Pages

1. Build the site (`npm run build`).
2. If deploying to a repository subpath (`https://<user>.github.io/<repo>/`), set `base: '/<repo>/'` in `vite.config.ts` before building.
3. Publish the `dist/` directory via GitHub Actions (`actions/deploy-pages`).
