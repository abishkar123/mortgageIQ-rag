const ENV_ALIASES: Array<[string, string]> = [
  ["LANGSMITH_API_KEY", "LANGCHAIN_API_KEY"],
  ["LANGSMITH_TRACING", "LANGCHAIN_TRACING_V2"],
  ["LANGSMITH_PROJECT", "LANGCHAIN_PROJECT"],
  ["LANGSMITH_ENDPOINT", "LANGCHAIN_ENDPOINT"]
];

export function configureLangSmithEnv(): void {
  for (const [target, source] of ENV_ALIASES) {
    if (!process.env[target] && process.env[source]) {
      process.env[target] = process.env[source];
    }
  }
}
