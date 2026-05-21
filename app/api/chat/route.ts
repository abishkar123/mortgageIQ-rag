import { NextResponse } from "next/server";
import { PAGES } from "@/lib/pages";
import { answerQuestion } from "@/lib/rag";
import { loadOrBuildCorpus } from "@/lib/store";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { question?: string };
    const question = body.question?.trim();

    if (!question) {
      return NextResponse.json({ error: "Missing question" }, { status: 400 });
    }

    const corpus = await loadOrBuildCorpus();
    const result = await answerQuestion(question, corpus.chunks);

    return NextResponse.json({
      ...result,
      pages: PAGES.length
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
