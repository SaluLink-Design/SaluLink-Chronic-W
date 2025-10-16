# SaluLink Chronic Treatment App (React + TypeScript + Vite)

AI-assisted workflow for chronic condition management using ClinicalBERT (stub) + Authi 1.0 knowledge base.

## Prerequisites

- Node 18+

## 1) Build Authi 1.0 knowledge file

From workspace root:

```bash
node "scripts/build-authi.mjs"
```

Output: `data/authi-1.0.json`

## 2) Start the React app

```bash
cd "salulink-chronic"
npm install
npm run dev
```

Then open the printed local URL (e.g., <http://localhost:5174>).

## Data loading

The app fetches the consolidated dataset from `public/data/authi-1.0.json`. Ensure the file exists:

```bash
mkdir -p public/data
cp ../data/authi-1.0.json public/data/authi-1.0.json
```

## Features

- Initial Assessment → ClinicalBERT stub extracts candidate conditions
- ICD-10 selection per condition (from Authi 1.0)
- Treatment selection (Diagnostic + Ongoing baskets)
- Evidence notes capture
- Medicine selection with plan exclusions and motivation input
- Claim summary view
- Save case to local storage; export summary to PDF

## Notes

- ClinicalBERT is represented by a stub in `src/services/clinicalBert.ts` and should be replaced with a real model/service.
- The builder `scripts/build-authi.mjs` parses multi-line CSV fields and merges the datasets into a single JSON.

## Credits

- Design reference: SaluLink Chronic App Figma
