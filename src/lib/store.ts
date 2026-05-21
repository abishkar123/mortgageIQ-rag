import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { buildCorpus } from "./scrape";
import { PAGES } from "./pages";
import type { CorpusDocument } from "./types";

export function corpusPath(): string {
  return resolve(process.cwd(), process.env.MORTGAGEIQ_CORPUS_PATH ?? "./data/corpus.json");
}

async function ensureParentDir(filePath: string): Promise<void> {
  await mkdir(dirname(filePath), { recursive: true });
}

export async function saveCorpus(document: CorpusDocument): Promise<void> {
  const filePath = corpusPath();
  await ensureParentDir(filePath);
  await writeFile(filePath, JSON.stringify(document, null, 2), "utf8");
}

export async function loadCorpus(): Promise<CorpusDocument | null> {
  const filePath = corpusPath();
  try {
    const raw = await readFile(filePath, "utf8");
    return JSON.parse(raw) as CorpusDocument;
  } catch {
    return null;
  }
}

export async function loadOrBuildCorpus(): Promise<CorpusDocument> {
  const existing = await loadCorpus();
  if (existing) {
    return existing;
  }

  const chunks = await buildCorpus(PAGES);
  const document: CorpusDocument = {
    generatedAt: new Date().toISOString(),
    pages: PAGES,
    chunks
  };

  await saveCorpus(document);
  return document;
}

