import { GoogleGenAI } from "@google/genai";

export type MemoryCandidate = {
  id: string;
  kind: string;
  content: string;
  characterId: string | null;
  embeddingJson: string | null;
  updatedAt: Date;
  importance: number;
};

/** Uses Gemini embeddings when available; callers should treat failure as non-fatal. */
export async function createEmbedding(ai: GoogleGenAI, content: string): Promise<number[] | null> {
  try {
    const api = ai.models as unknown as {
      embedContent(args: { model: string; contents: string }): Promise<{ embeddings?: Array<{ values?: number[] }> }>;
    };
    const result = await api.embedContent({ model: process.env.GEMINI_EMBEDDING_MODEL || "gemini-embedding-001", contents: content.slice(0, 8000) });
    const values = result.embeddings?.[0]?.values;
    return Array.isArray(values) && values.length ? values : null;
  } catch (error) {
    console.warn("Embedding generation unavailable; using lexical memory ranking:", error);
    return null;
  }
}

export function cosineSimilarity(a: number[], b: number[]): number {
  if (!a.length || a.length !== b.length) return 0;
  let dot = 0, aa = 0, bb = 0;
  for (let i = 0; i < a.length; i++) { dot += a[i] * b[i]; aa += a[i] * a[i]; bb += b[i] * b[i]; }
  return aa && bb ? dot / Math.sqrt(aa * bb) : 0;
}

function lexicalSimilarity(query: string, content: string): number {
  const tokens = (s: string) => new Set(s.toLocaleLowerCase().normalize("NFKC").match(/[\p{L}\p{N}]{2,}/gu) || []);
  const a = tokens(query), b = tokens(content);
  if (!a.size || !b.size) return 0;
  let overlap = 0;
  for (const token of a) if (b.has(token)) overlap++;
  return overlap / Math.sqrt(a.size * b.size);
}

export function rankMemories(query: string, queryEmbedding: number[] | null, memories: MemoryCandidate[], limit = 12) {
  const now = Date.now();
  return memories.map((memory) => {
    let semantic = 0;
    if (queryEmbedding && memory.embeddingJson) {
      try { semantic = cosineSimilarity(queryEmbedding, JSON.parse(memory.embeddingJson)); } catch { /* malformed legacy vector */ }
    }
    const lexical = lexicalSimilarity(query, memory.content);
    const ageDays = Math.max(0, (now - memory.updatedAt.getTime()) / 86400000);
    const recency = Math.exp(-ageDays / 180);
    const scope = memory.characterId ? 1 : 0.92;
    const importance = Math.max(0, Math.min(1, memory.importance ?? 0.5));
    const score = (semantic ? semantic * 0.68 + lexical * 0.18 : lexical * 0.76) + recency * 0.08 + scope * 0.02 + importance * 0.04;
    return { ...memory, relevanceScore: score };
  }).sort((a, b) => b.relevanceScore - a.relevanceScore).slice(0, limit);
}

export function parseJsonObject<T>(raw: string, fallback: T): T {
  const cleaned = raw.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start < 0 || end <= start) return fallback;
  try { return JSON.parse(cleaned.slice(start, end + 1)) as T; } catch { return fallback; }
}
