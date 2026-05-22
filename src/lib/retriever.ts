import { Document } from "@langchain/core/documents";
import { BaseRetriever } from "@langchain/core/retrievers";
import type { CorpusChunk } from "./types";

function normalize(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9\s]/g, " ");
}

function tokenize(text: string): Set<string> {
  return new Set(
    normalize(text)
      .split(/\s+/)
      .filter((token) => token.length > 2)
  );
}

function scoreQuestionAgainstChunk(question: string, chunk: CorpusChunk): number {
  const qTokens = tokenize(question);
  const cTokens = tokenize(chunk.text);

  let matches = 0;
  for (const token of qTokens) {
    if (cTokens.has(token)) {
      matches += 1;
    }
  }

  return matches / Math.max(qTokens.size, 1);
}

export class CorpusRetriever extends BaseRetriever<Record<string, unknown>> {
  lc_namespace = ["mortgageiq", "retriever"];

  constructor(
    private readonly chunks: CorpusChunk[],
    private readonly limit = 4
  ) {
    super({
      tags: ["mortgageiq", "corpus-retriever"]
    });
  }

  async _getRelevantDocuments(query: string): Promise<Document[]> {
    return this.chunks
      .map((chunk) => ({
        chunk,
        score: scoreQuestionAgainstChunk(query, chunk)
      }))
      .filter(({ score }) => score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, this.limit)
      .map(({ chunk, score }) => {
        return new Document({
          pageContent: chunk.text,
          metadata: {
            id: chunk.id,
            url: chunk.url,
            category: chunk.category,
            source: chunk.source,
            score
          }
        });
      });
  }
}

export function buildContextFromDocuments(docs: Document[]): { context: string; sources: string[] } {
  const context = docs.map((doc) => doc.pageContent).join("\n\n---\n\n");
  const sources = Array.from(
    new Set(
      docs
        .map((doc) => {
          const url = doc.metadata?.url;
          return typeof url === "string" ? url : "";
        })
        .filter((url) => url.length > 0)
    )
  );

  return { context, sources };
}
