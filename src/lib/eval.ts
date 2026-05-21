import type { CorpusChunk, EvalCase } from "./types";
import { answerQuestion } from "./rag";

export const GOLDEN_SET: EvalCase[] = [
  {
    question: "What is the difference between a fixed rate and variable rate home loan?",
    groundTruth:
      "A fixed rate home loan locks in your interest rate for a set period so repayments stay the same. A variable rate moves with the market."
  },
  {
    question: "What is an offset account?",
    groundTruth:
      "An offset account is a transaction account linked to your home loan. The balance in the offset account reduces the loan principal you are charged interest on."
  },
  {
    question: "Can I get a home loan if I am self-employed?",
    groundTruth:
      "Yes. Mortgage House offers Self-Employed Home Loans and Low Doc / Alt Doc options that accept alternative income evidence such as BAS statements or accountant letters."
  },
  {
    question: "What is a construction loan?",
    groundTruth:
      "A construction loan is a home loan designed for building a new home. Funds are released in stages as construction milestones are completed rather than all at once."
  },
  {
    question: "What is LMI?",
    groundTruth:
      "LMI stands for Lenders Mortgage Insurance. It protects the lender if the borrower defaults. It is typically required when the deposit is less than 20% of the property value."
  },
  {
    question: "What is a bridging loan?",
    groundTruth:
      "A bridging loan is a short-term loan that helps you buy a new property before selling your existing one. It bridges the financial gap between the two transactions."
  },
  {
    question: "What is a split home loan?",
    groundTruth:
      "A split home loan divides your mortgage into a fixed rate portion and a variable rate portion, giving you the certainty of fixed repayments on part of the loan while benefiting from rate drops on the other."
  },
  {
    question: "Can I move my home loan to a new property?",
    groundTruth:
      "Yes. Mortgage House offers portable home loans that allow you to transfer your existing loan to a new property without refinancing."
  },
  {
    question: "What is a low doc home loan?",
    groundTruth:
      "A low doc home loan is designed for borrowers who cannot provide standard income documentation such as payslips. It uses alternative verification like BAS statements or a self-certification of income."
  },
  {
    question: "What is a line of credit home loan?",
    groundTruth:
      "A line of credit home loan lets you draw down funds up to an approved limit using the equity in your property. You pay interest only on the amount you use."
  }
];

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((token) => token.length > 2);
}

function overlapScore(answer: string, groundTruth: string): number {
  const answerTokens = new Set(tokenize(answer));
  const truthTokens = new Set(tokenize(groundTruth));

  let shared = 0;
  for (const token of truthTokens) {
    if (answerTokens.has(token)) {
      shared += 1;
    }
  }

  return shared / Math.max(truthTokens.size, 1);
}

export async function runEval(chain: (question: string) => Promise<{ answer: string; sources: string[] }>, corpus: CorpusChunk[]) {
  const rows: Array<{ question: string; answer: string; score: number; sources: string[] }> = [];

  for (const item of GOLDEN_SET) {
    const result = await chain(item.question);
    rows.push({
      question: item.question,
      answer: result.answer,
      score: overlapScore(result.answer, item.groundTruth),
      sources: result.sources
    });
  }

  const averageScore = rows.reduce((sum, row) => sum + row.score, 0) / Math.max(rows.length, 1);

  return {
    corpusSize: corpus.length,
    rows,
    averageScore
  };
}

