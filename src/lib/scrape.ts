import * as cheerio from "cheerio";
import { chunkText } from "./chunk";
import type { CorpusChunk, PageDefinition } from "./types";

const USER_AGENT = "Mozilla/5.0 (compatible; MortgageIQ-bot/1.0)";

function slugFromUrl(url: string): string {
  const parts = url.replace(/\/+$/, "").split("/");
  return parts[parts.length - 1] || "home";
}

async function fetchText(url: string): Promise<string> {
  const response = await fetch(url, {
    headers: {
      "user-agent": USER_AGENT
    }
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch ${url}: ${response.status} ${response.statusText}`);
  }

  return response.text();
}

export async function scrapePage(url: string): Promise<string> {
  const html = await fetchText(url);
  const $ = cheerio.load(html);

  $("script, style, nav, footer, header, form, noscript").remove();

  const main =
    $("main").first().text() ||
    $("article").first().text() ||
    $(".entry-content").first().text() ||
    $("body").text() ||
    "";

  const lines = main
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length > 40);

  return lines.join("\n");
}

export async function buildCorpus(pages: PageDefinition[]): Promise<CorpusChunk[]> {
  const chunks: CorpusChunk[] = [];

  for (const page of pages) {
    try {
      const rawText = await scrapePage(page.url);
      const pageChunks = chunkText(rawText);
      const source = slugFromUrl(page.url);

      for (let index = 0; index < pageChunks.length; index += 1) {
        chunks.push({
          id: `${source}-${index + 1}`,
          text: pageChunks[index],
          url: page.url,
          category: page.category,
          source
        });
      }
    } catch (error) {
      console.warn(`WARNING: failed to scrape ${page.url}`, error);
    }
  }

  return chunks;
}

