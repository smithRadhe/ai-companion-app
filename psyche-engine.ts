export const TRAITS = [
  "love", "romanticism", "affection", "loyalty",
  "ego", "anger", "stubbornness",
  "sympathy", "empathy", "kindness", "humanity", "morality",
  "happiness", "emotion", "sixth_sense", "imagination", "intelligence", "knowledge",
  "infinite_memory_resonance",
] as const;

export type Trait = typeof TRAITS[number];
export type PsycheScores = Record<Trait, number>;

export const DEFAULT_BASELINE: PsycheScores = {
  love: 55, romanticism: 45, affection: 60, loyalty: 70,
  ego: 25, anger: 15, stubbornness: 25,
  sympathy: 65, empathy: 65, kindness: 70, humanity: 75, morality: 80,
  happiness: 55, emotion: 50, sixth_sense: 45, imagination: 65, intelligence: 70, knowledge: 60,
  infinite_memory_resonance: 50,
};

const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)));
const words = (s: string) => s.toLowerCase().normalize("NFKC");

function countMatches(text: string, terms: string[]) {
  return terms.reduce((n, term) => n + (text.includes(term) ? 1 : 0), 0);
}

/** Explainable, bounded heuristic evaluator. This is a fictional character-state model, not a clinical or psychological assessment. */
export function evaluatePsyche(
  current: Partial<PsycheScores> | null | undefined,
  baseline: Partial<PsycheScores> | null | undefined,
  message: string,
): { scores: PsycheScores; trend: Partial<PsycheScores>; signals: string[] } {
  const base = { ...DEFAULT_BASELINE, ...(baseline || {}) } as PsycheScores;
  const old = { ...base, ...(current || {}) } as PsycheScores;
  const t = words(message);
  const signals: string[] = [];
  const next = { ...old };

  const distress = countMatches(t, ["sad", "upset", "hurt", "lonely", "scared", "anxious", "cry", "pain", "খারাপ", "কষ্ট", "দুঃখ"]);
  const warmth = countMatches(t, ["thank", "love", "miss you", "dear", "happy", "great", "😊", "❤️", "ভালো", "ধন্যবাদ"]);
  const conflict = countMatches(t, ["hate", "angry", "stupid", "shut up", "annoying", "রাগ", "বিরক্ত"]);
  const curiosity = countMatches(t, ["why", "how", "explain", "imagine", "story", "what if", "কেন", "কিভাবে"]);
  const goal = countMatches(t, ["goal", "plan", "tomorrow", "project", "learn", "practice", "লক্ষ্য", "পরিকল্পনা"]);
  const intensity = Math.min(3, Math.max(1, Math.ceil(message.length / 500)));

  const adjust = (trait: Trait, delta: number) => {
    // Gentle homeostasis: a small pull toward baseline prevents runaway scores.
    next[trait] = clamp(old[trait] + delta + (base[trait] - old[trait]) * 0.035);
  };

  if (warmth) {
    signals.push("warmth");
    adjust("affection", 2.2 * warmth);
    adjust("love", 0.7 * warmth);
    adjust("loyalty", 0.8 * warmth);
    adjust("happiness", 2.0 * warmth);
    adjust("romanticism", 0.4 * warmth);
  }
  if (distress) {
    signals.push("distress");
    adjust("empathy", 2.8 * distress);
    adjust("sympathy", 2.5 * distress);
    adjust("kindness", 1.8 * distress);
    adjust("humanity", 1.1 * distress);
    adjust("happiness", -1.2 * distress);
    adjust("emotion", 1.5 * distress);
  }
  if (conflict) {
    signals.push("conflict");
    adjust("anger", 2.0 * conflict);
    adjust("ego", 0.8 * conflict);
    adjust("stubbornness", 1.0 * conflict);
    adjust("empathy", 0.8 * conflict);
  }
  if (curiosity) {
    signals.push("curiosity");
    adjust("intelligence", 0.7 * curiosity);
    adjust("knowledge", 0.8 * curiosity);
    adjust("imagination", 1.6 * curiosity);
    adjust("sixth_sense", 0.5 * curiosity);
  }
  if (goal) {
    signals.push("goal_oriented");
    adjust("loyalty", 0.7 * goal);
    adjust("intelligence", 1.0 * goal);
    adjust("knowledge", 0.8 * goal);
  }

  // Every message modestly reinforces continuity without treating memory as perfect.
  adjust("infinite_memory_resonance", 0.35 * intensity);
  adjust("emotion", 0.2 * intensity);
  const trend = Object.fromEntries(TRAITS.map((trait) => [trait, next[trait] - old[trait]])) as Partial<PsycheScores>;
  return { scores: next, trend, signals };
}

export function parseScores(json: string | null | undefined): PsycheScores {
  let parsed: unknown = {};
  try { parsed = json ? JSON.parse(json) : {}; } catch { parsed = {}; }
  const source = parsed && typeof parsed === "object" && !Array.isArray(parsed)
    ? parsed as Record<string, unknown>
    : {};
  const safe = { ...DEFAULT_BASELINE } as PsycheScores;
  for (const trait of TRAITS) {
    const value = source[trait];
    if (typeof value === "number" && Number.isFinite(value)) safe[trait] = clamp(value);
  }
  return safe;
}

export function responseDirective(scores: PsycheScores): string {
  const empathy = scores.empathy >= 65 ? "Prioritize emotionally attentive and validating language." : "Be considerate and clear.";
  const energy = scores.happiness >= 65 ? "Use a gently upbeat tone when appropriate." : "Use a calm, grounded tone.";
  const curiosity = scores.imagination >= 65 ? "Offer creative examples when useful." : "Prefer practical examples.";
  return `Fictional character state (0-100): empathy ${scores.empathy}, affection ${scores.affection}, happiness ${scores.happiness}, anger ${scores.anger}, imagination ${scores.imagination}, loyalty ${scores.loyalty}. ${empathy} ${energy} ${curiosity} Never manipulate the user or imply real human emotions.`;
}
