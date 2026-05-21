import { groqChat } from "./groq";
import type { ChatResult, CorpusChunk, RetrievedChunk } from "./types";

const SYSTEM_PROMPT = `You are MortgageIQ, a helpful assistant for Mortgage House Australia.
Answer the customer's question using ONLY the context provided below.
Always mention relevant loan types or products by name when applicable.
If the context does not contain enough information to answer, respond with:
"I don't have enough information to answer that accurately. Please call Mortgage House on 133 144 or visit mortgagehouse.com.au."
Never make up interest rates, fees, or eligibility rules.

Context:
{context}

Sources: {sources}`;

const COMPLIANCE_KEYWORDS = [
  "guarantee",
  "guaranteed",
  "definitely",
  "always qualify",
  "you will get",
  "no credit check",
  "100% approval"
];

const FALLBACK_ANSWER =
  "I don't have enough information to answer that accurately. Please call Mortgage House on 133 144 or visit mortgagehouse.com.au.";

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

export function retrieveAndRank(question: string, chunks: CorpusChunk[], limit = 4): RetrievedChunk[] {
  return chunks
    .map((chunk) => ({
      ...chunk,
      score: scoreQuestionAgainstChunk(question, chunk)
    }))
    .filter((chunk) => chunk.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

function buildContext(chunks: RetrievedChunk[]): { context: string; sources: string[] } {
  const context = chunks.map((chunk) => chunk.text).join("\n\n---\n\n");
  const sources = Array.from(new Set(chunks.map((chunk) => chunk.url)));
  return { context, sources };
}

function complianceGuard(answer: string): string {
  const lower = answer.toLowerCase();
  for (const keyword of COMPLIANCE_KEYWORDS) {
    if (lower.includes(keyword)) {
      return `${answer}\n\n⚠️ Note: Always confirm eligibility with a Mortgage House broker.`;
    }
  }
  return answer;
}

export async function answerQuestion(question: string, chunks: CorpusChunk[]): Promise<ChatResult> {
  const ranked = retrieveAndRank(question, chunks);

  if (!ranked.length) {
    return {
      answer: FALLBACK_ANSWER,
      sources: []
    };
  }

  const { context, sources } = buildContext(ranked);
  const rawAnswer = await groqChat([
    {
      role: "system",
      content: SYSTEM_PROMPT.replace("{context}", context).replace(
        "{sources}",
        sources.map((source) => `- ${source}`).join("\n")
      )
    },
    {
      role: "user",
      content: question
    }
  ]);

  const finalAnswer = rawAnswer.trim() ? complianceGuard(rawAnswer) : FALLBACK_ANSWER;
  return {
    answer: finalAnswer,
    sources,
    contextRaw: context
  };
}

