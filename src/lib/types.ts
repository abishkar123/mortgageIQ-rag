export type PageDefinition = {
  url: string;
  category: string;
};

export type CorpusChunk = {
  id: string;
  text: string;
  url: string;
  category: string;
  source: string;
};

export type CorpusDocument = {
  generatedAt: string;
  pages: PageDefinition[];
  chunks: CorpusChunk[];
};

export type RetrievedChunk = CorpusChunk & {
  score: number;
};

export type ChatResult = {
  answer: string;
  sources: string[];
  contextRaw?: string;
};

export type EvalCase = {
  question: string;
  groundTruth: string;
};

