# Filesure Company Search

A client-side company directory and typo-tolerant search application built with React, TypeScript, Vite, Tailwind CSS, Fuse.js, and Papa Parse.

## Features

- **Typo-Tolerant Search**: Powered by Fuse.js and a multi-tier ranking engine covering current company names, previous company names, and registration numbers.
- **Corporate Normalization**: Handles case differences, repeated whitespace, punctuation (`()`, `-`, `/`, `.`), and common Indian corporate suffixes (`Pvt Ltd` ↔ `Private Limited`, `Ltd` ↔ `Limited`).
- **Disambiguation for Duplicate Names**: Preserves all 600 records without deduplication and distinguishes same-name entities by registration number, state, incorporation date, status, and paid-up capital.
- **Dynamic Filtering**: Filter by registered State and Company Status derived directly from the CSV dataset, individually or combined with live search.
- **Accessible Details Drawer**: Responsive modal/drawer displaying full company attributes and one-click registration number copy.

## Local Setup

```bash
npm install
npm run dev
```

The application will run locally at `http://localhost:3000`.

## Validation & Build

Run the dataset and search validation tests:

```bash
npx tsx tests/validate.ts
```

Run TypeScript type-checking and build for production:

```bash
npm run lint
npm run build
```

The production bundle is emitted to `dist/` with the CSV dataset bundled directly into the client build (no backend required).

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
