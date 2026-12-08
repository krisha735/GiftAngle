import { PreprocessingStepPreview } from '../types/giftangle';

export const STOPWORDS = new Set([
  'a',
  'an',
  'and',
  'are',
  'as',
  'at',
  'be',
  'by',
  'for',
  'from',
  'has',
  'he',
  'in',
  'is',
  'it',
  'its',
  'of',
  'on',
  'or',
  'she',
  'that',
  'the',
  'their',
  'they',
  'this',
  'to',
  'was',
  'were',
  'will',
  'with',
  'year',
  'old',
  'aged',
  'priced',
  'price',
  'item',
  'order',
  'status',
]);

export function lowercaseText(text: string): string {
  return text.toLowerCase();
}

export function cleanPunctuation(text: string): string {
  // Replace punctuation and symbols with spaces while keeping letters, digits, and internal apostrophe removal
  return text
    .replace(/['’`]/g, '')
    .replace(/[^a-z0-9\s]/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function tokenizeRaw(cleanedText: string): string[] {
  if (!cleanedText) return [];
  return cleanedText.split(/\s+/).filter(Boolean);
}

export function filterStopwordsAndShortTokens(tokens: string[]): {
  filteredTokens: string[];
  removedStopwords: string[];
} {
  const filteredTokens: string[] = [];
  const removedStopwords: string[] = [];

  for (const token of tokens) {
    const isNumeric = /^\d+$/.test(token);
    if (STOPWORDS.has(token)) {
      removedStopwords.push(token);
      continue;
    }
    if (token.length < 2 && !isNumeric) {
      removedStopwords.push(token);
      continue;
    }
    filteredTokens.push(token);
  }

  return { filteredTokens, removedStopwords };
}

export function preprocessText(text: string): string[] {
  const lower = lowercaseText(text);
  const cleaned = cleanPunctuation(lower);
  const rawTokens = tokenizeRaw(cleaned);
  const { filteredTokens } = filterStopwordsAndShortTokens(rawTokens);
  return filteredTokens;
}

export function buildBagOfWordsCounts(tokens: string[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const token of tokens) {
    counts.set(token, (counts.get(token) ?? 0) + 1);
  }
  return counts;
}

export function previewPreprocessing(text: string): PreprocessingStepPreview {
  const lowercased = lowercaseText(text);
  const punctuationRemoved = cleanPunctuation(lowercased);
  const allTokens = tokenizeRaw(punctuationRemoved);
  const { filteredTokens, removedStopwords } = filterStopwordsAndShortTokens(allTokens);
  const counts = buildBagOfWordsCounts(filteredTokens);

  const bowVector = Array.from(counts.entries())
    .map(([token, count]) => ({ token, count }))
    .sort((a, b) => b.count - a.count || a.token.localeCompare(b.token));

  return {
    originalText: text,
    lowercased,
    punctuationRemoved,
    allTokens,
    removedStopwords,
    filteredTokens,
    bowVector,
  };
}
