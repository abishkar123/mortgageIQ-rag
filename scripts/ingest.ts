import { writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { buildCorpus } from "../src/lib/scrape";
import { PAGES } from "../src/lib/pages";
import type { CorpusDocument } from "../src/lib/types";
import { saveCorpus } from "../src/lib/store";

async function main() {
  const chunks = await buildCorpus(PAGES);
  const corpus: CorpusDocument = {
    generatedAt: new Date().toISOString(),
    pages: PAGES,
    chunks
  };

  await saveCorpus(corpus);
  await writeFile(resolve(process.cwd(), "data", "corpus-metadata.json"), JSON.stringify({
    pages: PAGES.length,
    chunks: chunks.length,
    generatedAt: corpus.generatedAt
  }, null, 2));

  console.log(`Done. Stored ${chunks.length} chunks.`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});

