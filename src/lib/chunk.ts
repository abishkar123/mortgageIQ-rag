export function chunkText(text: string, chunkSize = 600, overlap = 80): string[] {
  const cleaned = text
    .replace(/\r/g, "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  if (cleaned.length === 0) {
    return [];
  }

  const chunks: string[] = [];
  let current = "";

  const flush = () => {
    const trimmed = current.trim();
    if (trimmed.length > 40) {
      chunks.push(trimmed);
    }
  };

  for (const line of cleaned) {
    if ((current + "\n" + line).length > chunkSize && current) {
      flush();
      const overlapText = current.slice(Math.max(0, current.length - overlap));
      current = overlapText ? `${overlapText}\n${line}` : line;
    } else {
      current = current ? `${current}\n${line}` : line;
    }
  }

  flush();
  return chunks;
}

