# MortgageIQ TypeScript Rewrite

This folder contains a TypeScript/Next.js rewrite of the MortgageIQ assistant.

## Stack

- Next.js
- React
- TypeScript
- Cheerio
- LangChain.js
- LangSmith tracing
- Groq via LangChain
- Local JSON corpus storage
- Native `fetch` for site ingestion

## Setup

```bash
cd mortgageiq-ts
npm install
cp .env.example .env.local
```

Fill in:

- `GROQ_API_KEY`
- `GROQ_MODEL` if you want a different Groq model
- `LANGSMITH_API_KEY` or legacy `LANGCHAIN_API_KEY`
- `LANGSMITH_TRACING=true` or legacy `LANGCHAIN_TRACING_V2=true`
- `LANGSMITH_PROJECT` or legacy `LANGCHAIN_PROJECT`
- `LANGSMITH_ENDPOINT` if you are using a self-hosted LangSmith deployment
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
- Retrieval uses a lightweight lexical retriever implemented as a LangChain `BaseRetriever`.
- Answer generation uses a LangChain prompt/model chain with Groq as the chat provider.
- LangSmith tracing is enabled through environment variables and works with either `LANGSMITH_*` or the legacy `LANGCHAIN_*` aliases.
- The eval harness is a TS port of the original golden-set gate, using overlap scoring instead of Python RAGAS.
