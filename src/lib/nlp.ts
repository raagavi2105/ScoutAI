export function normalizeText(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
}

export function tokenize(text: string): string[] {
  return normalizeText(text)
    .split(" ")
    .filter((token) => token.length > 2);
}

export function cosineLikeSimilarity(a: string, b: string): number {
  const tokensA = tokenize(a);
  const tokensB = tokenize(b);

  if (!tokensA.length || !tokensB.length) {
    return 0;
  }

  const freqA = new Map<string, number>();
  const freqB = new Map<string, number>();

  for (const token of tokensA) {
    freqA.set(token, (freqA.get(token) ?? 0) + 1);
  }

  for (const token of tokensB) {
    freqB.set(token, (freqB.get(token) ?? 0) + 1);
  }

  let dot = 0;
  let magA = 0;
  let magB = 0;

  for (const value of freqA.values()) {
    magA += value * value;
  }

  for (const value of freqB.values()) {
    magB += value * value;
  }

  for (const [token, valueA] of freqA.entries()) {
    dot += valueA * (freqB.get(token) ?? 0);
  }

  return dot / (Math.sqrt(magA) * Math.sqrt(magB));
}

export function clampScore(score: number): number {
  return Math.max(0, Math.min(100, Math.round(score)));
}

