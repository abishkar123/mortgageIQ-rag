import { StringOutputParser } from "@langchain/core/output_parsers";
import { ChatPromptTemplate } from "@langchain/core/prompts";
import { ChatGroq } from "@langchain/groq";
import { buildContextFromDocuments, CorpusRetriever } from "./retriever";
import { configureLangSmithEnv } from "./langsmith";
import type { ChatResult, CorpusChunk } from "./types";

configureLangSmithEnv();

const SYSTEM_PROMPT = `You are MortgageIQ, a helpful assistant for Mortgage House Australia.
Answer the customer's question using ONLY the context provided in the conversation.
Always mention relevant loan types or products by name when applicable.
If the supplied context does not contain enough information to answer, respond with:
"I don't have enough information to answer that accurately. Please call Mortgage House on 133 144 or visit mortgagehouse.com.au."
Never make up interest rates, fees, or eligibility rules.
`;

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

function complianceGuard(answer: string): string {
  const lower = answer.toLowerCase();
  for (const keyword of COMPLIANCE_KEYWORDS) {
    if (lower.includes(keyword)) {
      return `${answer}\n\n⚠️ Note: Always confirm eligibility with a Mortgage House broker.`;
    }
  }
  return answer;
}

let modelPromise: Promise<ChatGroq> | null = null;

async function getChatModel(): Promise<ChatGroq> {
  if (!modelPromise) {
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
      throw new Error("Missing GROQ_API_KEY");
    }

    modelPromise = Promise.resolve(
      new ChatGroq({
        apiKey,
        model: process.env.GROQ_MODEL ?? "llama-3.1-8b-instant",
        temperature: 0.1,
        maxTokens: 512
      })
    );
  }

  return modelPromise;
}

const prompt = ChatPromptTemplate.fromMessages([
  ["system", SYSTEM_PROMPT],
  [
    "human",
    "Question: {question}\n\nContext:\n{context}\n\nSources:\n{sources}"
  ]
]);

export async function answerQuestion(question: string, chunks: CorpusChunk[]): Promise<ChatResult> {
  const retriever = new CorpusRetriever(chunks);
  const documents = await retriever.invoke(question);

  if (!documents.length) {
    return {
      answer: FALLBACK_ANSWER,
      sources: []
    };
  }

  const { context, sources } = buildContextFromDocuments(documents);
  const chain = prompt.pipe(await getChatModel()).pipe(new StringOutputParser());
  const rawAnswer = await chain.invoke({
    question,
    context,
    sources: sources.map((source) => `- ${source}`).join("\n")
  });

  const finalAnswer = rawAnswer.trim() ? complianceGuard(rawAnswer) : FALLBACK_ANSWER;
  return {
    answer: finalAnswer,
    sources,
    contextRaw: context
  };
}
