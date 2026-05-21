# MortgageIQ TypeScript Rewrite

This folder contains a TypeScript/Next.js rewrite of the MortgageIQ assistant.

## Stack

- Next.js
- React
- TypeScript
- Cheerio
- Native `fetch`
- Local JSON corpus storage
- Groq chat completions

## Setup

```bash
cd mortgageiq-ts
npm install
cp .env.example .env.local
```

Fill in:

- `GROQ_API_KEY`
- `GROQ_MODEL` if you want a different Groq model
- `MORTGAGEIQ_CORPUS_PATH` if you want a custom corpus location

## Scripts

```bash
npm run ingest
npm run dev
npm run eval
npm run typecheck
```

## Notes

- Ingestion scrapes Mortgage House pages into a local JSON corpus.
- Retrieval uses a lightweight lexical ranker to stay dependency-light in TypeScript.
- The eval harness is a TS port of the original golden-set gate, using overlap scoring instead of Python RAGAS.

