export type DatasetFormat = 'two_col' | 'store_10col';

export type TargetMode = 'direction' | 'satisfaction';

export interface StoreRowRaw {
  Child_Name: string;
  Age: string;
  Gender: string;
  Country: string;
  Gift_Item: string;
  Gift_Category: string;
  Gift_Price: string;
  Delivery_Date: string;
  Delivery_Status: string;
  Feedback: string;
}

export interface DatasetRecord {
  id: number;
  text: string;
  label: string;
  rawRow: Record<string, string>;
  hasMissing: boolean;
  isDuplicate: boolean;
  missingFields: string[];
}

export interface ClassDistributionItem {
  label: string;
  count: number;
  percentage: number;
}

export interface ParsedDatasetResult {
  fileName: string;
  delimiter: ',' | '\t';
  format: DatasetFormat;
  headers: string[];
  targetMode: TargetMode;
  records: DatasetRecord[];
  rawRowCount: number;
  missingRowCount: number;
  duplicateRowCount: number;
  isCleaned: boolean;
  classDistribution: ClassDistributionItem[];
  validationError?: string;
}

export interface PreprocessingStepPreview {
  originalText: string;
  lowercased: string;
  punctuationRemoved: string;
  allTokens: string[];
  removedStopwords: string[];
  filteredTokens: string[];
  bowVector: Array<{ token: string; count: number }>;
}

export interface SplitSummary {
  trainRecords: DatasetRecord[];
  testRecords: DatasetRecord[];
  trainClassCounts: Record<string, number>;
  testClassCounts: Record<string, number>;
  seed: number;
}

export interface VocabularyEntry {
  token: string;
  totalTrainCount: number;
  countsByClass: Record<string, number>;
  likelihoods: Record<string, number>;
}

export interface TrainedNaiveBayesModel {
  classes: [string, string]; // [negativeClass, positiveClass]
  alpha: number;
  vocabulary: string[];
  vocabSet: Set<string>;
  vocabSize: number;
  trainDocCount: number;
  classDocCounts: Record<string, number>;
  classPriors: Record<string, number>;
  classLogPriors: Record<string, number>;
  classTotalTokenCounts: Record<string, number>;
  tokenCountsByClass: Record<string, Record<string, number>>;
  tokenLogLikelihoods: Record<string, Record<string, number>>;
  unseenLogLikelihoods: Record<string, number>;
  vocabularySummary: VocabularyEntry[];
  trainedAt: string;
}

export interface TokenContribution {
  token: string;
  countInInput: number;
  predictedClassLikelihood: number;
  otherClassLikelihood: number;
  logLikelihoodRatio: number; // positive supports predicted class
  weightedContribution: number;
  supportsClass: string;
}

export interface PredictionResult {
  predictedClass: string;
  otherClass: string;
  probabilities: Record<string, number>;
  logScores: Record<string, number>;
  tokens: string[];
  knownTokens: string[];
  unknownTokens: string[];
  contributions: TokenContribution[];
  usedPriorFallback: boolean;
}

export interface MisclassifiedRecord {
  id: number;
  text: string;
  actualLabel: string;
  predictedLabel: string;
  predictedProbability: number;
  matchedTokens: string[];
}

export interface EvaluationResult {
  negativeClass: string;
  positiveClass: string;
  totalTestCount: number;
  tp: number;
  tn: number;
  fp: number;
  fn: number;
  accuracy: number;
  precision: number;
  recall: number;
  f1Score: number;
  misclassified: MisclassifiedRecord[];
}

export interface SuggestedGiftIdea {
  title: string;
  categoryHint: string;
  rationale: string;
  safetyOrBudgetNote: string;
}

export interface DecisionSupportAdvice {
  summaryHeadline: string;
  tailoredTips: string[];
  detectedSignals: string[];
  suggestedGiftIdeas: {
    audienceLabel: string;
    ruleLabel: string;
    budgetTierNote: string;
    ideas: SuggestedGiftIdea[];
  };
  verificationChecklist: Array<{
    title: string;
    detail: string;
  }>;
  uncertaintyWarning: string;
}

