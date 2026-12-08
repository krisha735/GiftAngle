import {
  DatasetRecord,
  EvaluationResult,
  MisclassifiedRecord,
  TrainedNaiveBayesModel,
} from '../types/giftangle';
import { predictWithNaiveBayes } from './naiveBayes';

export function evaluateNaiveBayesModel(
  model: TrainedNaiveBayesModel,
  testRecords: DatasetRecord[],
): EvaluationResult {
  const [negativeClass, positiveClass] = model.classes;

  let tp = 0;
  let tn = 0;
  let fp = 0;
  let fn = 0;

  const misclassified: MisclassifiedRecord[] = [];

  for (const record of testRecords) {
    const prediction = predictWithNaiveBayes(model, record.text);
    const actual = record.label;
    const predicted = prediction.predictedClass;

    if (actual === positiveClass && predicted === positiveClass) {
      tp++;
    } else if (actual === negativeClass && predicted === negativeClass) {
      tn++;
    } else if (actual === negativeClass && predicted === positiveClass) {
      fp++;
      misclassified.push({
        id: record.id,
        text: record.text,
        actualLabel: actual,
        predictedLabel: predicted,
        predictedProbability: prediction.probabilities[predicted] ?? 0,
        matchedTokens: Array.from(new Set(prediction.knownTokens)),
      });
    } else if (actual === positiveClass && predicted === negativeClass) {
      fn++;
      misclassified.push({
        id: record.id,
        text: record.text,
        actualLabel: actual,
        predictedLabel: predicted,
        predictedProbability: prediction.probabilities[predicted] ?? 0,
        matchedTokens: Array.from(new Set(prediction.knownTokens)),
      });
    }
  }

  const totalTestCount = tp + tn + fp + fn;
  const accuracy = totalTestCount > 0 ? (tp + tn) / totalTestCount : 0;
  const precision = tp + fp > 0 ? tp / (tp + fp) : 0;
  const recall = tp + fn > 0 ? tp / (tp + fn) : 0;
  const f1Score =
    precision + recall > 0 ? (2 * precision * recall) / (precision + recall) : 0;

  return {
    negativeClass,
    positiveClass,
    totalTestCount,
    tp,
    tn,
    fp,
    fn,
    accuracy,
    precision,
    recall,
    f1Score,
    misclassified,
  };
}
