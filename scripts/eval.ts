import { writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { GOLDEN_SET, runEval } from "../src/lib/eval";
import { answerQuestion } from "../src/lib/rag";
import { loadOrBuildCorpus } from "../src/lib/store";

async function main() {
  const corpus = await loadOrBuildCorpus();
  const report = await runEval((question) => answerQuestion(question, corpus.chunks), corpus.chunks);
  const outputPath = resolve(process.cwd(), "eval_results.json");

  await writeFile(outputPath, JSON.stringify(report, null, 2), "utf8");

  console.log(`Evaluated ${GOLDEN_SET.length} questions.`);
  console.log(`Average score: ${report.averageScore.toFixed(3)}`);

  const threshold = 0.7;
  if (report.averageScore < threshold) {
    console.error(`Eval gate failed: ${report.averageScore.toFixed(3)} < ${threshold.toFixed(2)}`);
    process.exit(1);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});

