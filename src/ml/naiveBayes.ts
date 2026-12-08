import {
  DatasetRecord,
  PredictionResult,
  SplitSummary,
  TokenContribution,
  TrainedNaiveBayesModel,
  VocabularyEntry,
} from '../types/giftangle';
import { preprocessText } from './preprocessing';

// Deterministic Mulberry32 PRNG for reproducible stratified splitting
function createSeededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function deterministicShuffle<T>(items: T[], rand: () => number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function getCanonicalBinaryClasses(labels: string[]): [string, string] {
  const unique = Array.from(new Set(labels));
  const canonicalOrder = ['Everyday Utility', 'Play & Keepsake', 'Happy', 'Not Happy'];
  unique.sort((a, b) => {
    const idxA = canonicalOrder.indexOf(a);
    const idxB = canonicalOrder.indexOf(b);
    if (idxA !== -1 && idxB !== -1) return idxA - idxB;
    return a.localeCompare(b);
  });
  return [unique[0] ?? 'Class 0', unique[1] ?? 'Class 1'];
}

export function stratifiedTrainTestSplit(
  records: DatasetRecord[],
  seed = 2026,
): SplitSummary {
  const usable = records.filter((r) => r.text.trim().length > 0 && r.label.trim().length > 0);
  const rand = createSeededRandom(seed);

  const byClass = new Map<string, DatasetRecord[]>();
  for (const rec of usable) {
    const bucket = byClass.get(rec.label) ?? [];
    bucket.push(rec);
    byClass.set(rec.label, bucket);
  }

  const [class0, class1] = getCanonicalBinaryClasses(usable.map((r) => r.label));
  const orderedLabels = [class0, class1].filter((c) => byClass.has(c));

  const trainRecords: DatasetRecord[] = [];
  const testRecords: DatasetRecord[] = [];
  const trainClassCounts: Record<string, number> = {};
  const testClassCounts: Record<string, number> = {};

  for (const label of orderedLabels) {
    const group = deterministicShuffle(byClass.get(label) ?? [], rand);
    const testCount = group.length >= 2 ? Math.max(1, Math.round(group.length * 0.2)) : 0;
    const trainCount = group.length - testCount;

    const trainSlice = group.slice(0, trainCount);
    const testSlice = group.slice(trainCount);

    trainRecords.push(...trainSlice);
    testRecords.push(...testSlice);
    trainClassCounts[label] = trainSlice.length;
    testClassCounts[label] = testSlice.length;
  }

  // Deterministic shuffle of final train & test arrays while preserving exact stratification
  return {
    trainRecords: deterministicShuffle(trainRecords, rand),
    testRecords: deterministicShuffle(testRecords, rand),
    trainClassCounts,
    testClassCounts,
    seed,
  };
}

export function trainMultinomialNaiveBayes(
  split: SplitSummary,
  alpha = 1,
): TrainedNaiveBayesModel {
  const { trainRecords } = split;
  const classes = getCanonicalBinaryClasses(trainRecords.map((r) => r.label));

  // Build vocabulary strictly from the 80% training split ONLY
  const vocabSet = new Set<string>();
  const tokenizedTrainDocs: Array<{ label: string; tokens: string[] }> = [];

  for (const rec of trainRecords) {
    const tokens = preprocessText(rec.text);
    tokenizedTrainDocs.push({ label: rec.label, tokens });
    for (const token of tokens) {
      vocabSet.add(token);
    }
  }

  const vocabulary = Array.from(vocabSet).sort((a, b) => a.localeCompare(b));
  const vocabSize = vocabulary.length;
  const trainDocCount = trainRecords.length;

  const classDocCounts: Record<string, number> = {
    [classes[0]]: 0,
    [classes[1]]: 0,
  };
  const classTotalTokenCounts: Record<string, number> = {
    [classes[0]]: 0,
    [classes[1]]: 0,
  };
  const tokenCountsByClass: Record<string, Record<string, number>> = {
    [classes[0]]: {},
    [classes[1]]: {},
  };

  for (const doc of tokenizedTrainDocs) {
    classDocCounts[doc.label] = (classDocCounts[doc.label] ?? 0) + 1;
    for (const token of doc.tokens) {
      classTotalTokenCounts[doc.label] = (classTotalTokenCounts[doc.label] ?? 0) + 1;
      tokenCountsByClass[doc.label][token] =
        (tokenCountsByClass[doc.label][token] ?? 0) + 1;
    }
  }

  const classPriors: Record<string, number> = {};
  const classLogPriors: Record<string, number> = {};
  const tokenLogLikelihoods: Record<string, Record<string, number>> = {
    [classes[0]]: {},
    [classes[1]]: {},
  };
  const unseenLogLikelihoods: Record<string, number> = {};

  for (const c of classes) {
    const prior = trainDocCount > 0 ? classDocCounts[c] / trainDocCount : 0.5;
    classPriors[c] = prior;
    classLogPriors[c] = Math.log(Math.max(prior, 1e-12));

    const denominator = classTotalTokenCounts[c] + alpha * Math.max(vocabSize, 1);
    unseenLogLikelihoods[c] = Math.log(alpha / denominator);

    for (const word of vocabulary) {
      const count = tokenCountsByClass[c][word] ?? 0;
      const likelihood = (count + alpha) / denominator;
      tokenLogLikelihoods[c][word] = Math.log(likelihood);
    }
  }

  const vocabularySummary: VocabularyEntry[] = vocabulary
    .map((token) => {
      const c0Count = tokenCountsByClass[classes[0]][token] ?? 0;
      const c1Count = tokenCountsByClass[classes[1]][token] ?? 0;
      return {
        token,
        totalTrainCount: c0Count + c1Count,
        countsByClass: {
          [classes[0]]: c0Count,
          [classes[1]]: c1Count,
        },
        likelihoods: {
          [classes[0]]: Math.exp(tokenLogLikelihoods[classes[0]][token]),
          [classes[1]]: Math.exp(tokenLogLikelihoods[classes[1]][token]),
        },
      };
    })
    .sort((a, b) => b.totalTrainCount - a.totalTrainCount || a.token.localeCompare(b.token));

  return {
    classes,
    alpha,
    vocabulary,
    vocabSet,
    vocabSize,
    trainDocCount,
    classDocCounts,
    classPriors,
    classLogPriors,
    classTotalTokenCounts,
    tokenCountsByClass,
    tokenLogLikelihoods,
    unseenLogLikelihoods,
    vocabularySummary,
    trainedAt: new Date().toLocaleTimeString(),
  };
}

export function predictWithNaiveBayes(
  model: TrainedNaiveBayesModel,
  inputText: string,
): PredictionResult {
  const [c0, c1] = model.classes;
  const tokens = preprocessText(inputText);
  const knownTokens = tokens.filter((t) => model.vocabSet.has(t));
  const unknownTokens = tokens.filter((t) => !model.vocabSet.has(t));
  const usedPriorFallback = knownTokens.length === 0;

  const logScores: Record<string, number> = {
    [c0]: model.classLogPriors[c0],
    [c1]: model.classLogPriors[c1],
  };

  for (const token of knownTokens) {
    logScores[c0] += model.tokenLogLikelihoods[c0][token];
    logScores[c1] += model.tokenLogLikelihoods[c1][token];
  }

  // Log-sum-exp for numerically stable normalized posterior estimates
  const maxScore = Math.max(logScores[c0], logScores[c1]);
  const exp0 = Math.exp(logScores[c0] - maxScore);
  const exp1 = Math.exp(logScores[c1] - maxScore);
  const sumExp = exp0 + exp1;

  const probabilities: Record<string, number> = {
    [c0]: sumExp > 0 ? exp0 / sumExp : 0.5,
    [c1]: sumExp > 0 ? exp1 / sumExp : 0.5,
  };

  const predictedClass = probabilities[c1] >= probabilities[c0] ? c1 : c0;
  const otherClass = predictedClass === c1 ? c0 : c1;

  // Token-level log-likelihood ratio attribution
  const knownCounts = new Map<string, number>();
  for (const token of knownTokens) {
    knownCounts.set(token, (knownCounts.get(token) ?? 0) + 1);
  }

  const contributions: TokenContribution[] = Array.from(knownCounts.entries())
    .map(([token, countInInput]) => {
      const predLogLik = model.tokenLogLikelihoods[predictedClass][token];
      const otherLogLik = model.tokenLogLikelihoods[otherClass][token];
      const logLikelihoodRatio = predLogLik - otherLogLik;
      const weightedContribution = countInInput * logLikelihoodRatio;

      return {
        token,
        countInInput,
        predictedClassLikelihood: Math.exp(predLogLik),
        otherClassLikelihood: Math.exp(otherLogLik),
        logLikelihoodRatio,
        weightedContribution,
        supportsClass: logLikelihoodRatio >= 0 ? predictedClass : otherClass,
      };
    })
    .sort((a, b) => Math.abs(b.weightedContribution) - Math.abs(a.weightedContribution));

  return {
    predictedClass,
    otherClass,
    probabilities,
    logScores,
    tokens,
    knownTokens,
    unknownTokens,
    contributions,
    usedPriorFallback,
  };
}
