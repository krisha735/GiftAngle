import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CheckSquare,
  Gift,
  Info,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { generateHolidayDecisionSupport } from '../ml/decisionSupport';
import { predictWithNaiveBayes } from '../ml/naiveBayes';
import {
  DatasetFormat,
  PredictionResult,
  TargetMode,
  TokenContribution,
  TrainedNaiveBayesModel,
} from '../types/giftangle';

interface Step4TesterProps {
  model: TrainedNaiveBayesModel | null;
  targetMode: TargetMode;
  datasetFormat: DatasetFormat;
  onBack: () => void;
}

function renderHighlightedInput(
  rawText: string,
  contributions: TokenContribution[],
  predictedClass: string,
): React.ReactNode {
  const contribMap = new Map<string, TokenContribution>();
  for (const c of contributions) {
    contribMap.set(c.token, c);
  }

  // Split preserving whitespace and punctuation while identifying normalized tokens
  const segments = rawText.split(/([A-Za-z0-9]+)/);
  return segments.map((seg, idx) => {
    const cleanToken = seg.toLowerCase().replace(/[^a-z0-9]/g, '');
    const contrib = cleanToken ? contribMap.get(cleanToken) : undefined;
    if (!contrib) {
      return <span key={idx}>{seg}</span>;
    }

    const supportsPredicted = contrib.supportsClass === predictedClass;
    const isStrong = Math.abs(contrib.logLikelihoodRatio) >= 0.45;

    return (
      <mark
        key={idx}
        title={`${contrib.token}: supports "${contrib.supportsClass}" (log ratio ${contrib.logLikelihoodRatio >= 0 ? '+' : ''}${contrib.logLikelihoodRatio.toFixed(2)})`}
        className={`rounded px-1 py-0.5 font-medium ${
          supportsPredicted
            ? isStrong
              ? 'bg-[#184E3B]/20 text-[#0C231B] ring-1 ring-[#184E3B]/35'
              : 'bg-[#184E3B]/10 text-[#123528]'
            : isStrong
              ? 'bg-[#A41C2B]/15 text-[#8B1522] ring-1 ring-[#A41C2B]/30'
              : 'bg-[#FBF3DF] text-[#78510B]'
        }`}
      >
        {seg}
      </mark>
    );
  });
}

export function Step4Tester({
  model,
  targetMode,
  datasetFormat,
  onBack,
}: Step4TesterProps) {
  const [inputText, setInputText] = useState('');
  const [analysedText, setAnalysedText] = useState('');
  const [prediction, setPrediction] = useState<PredictionResult | null>(null);

  const samplePrompts = useMemo(() => {
    if (datasetFormat === 'store_10col' && targetMode === 'satisfaction') {
      return [
        {
          label: 'Delivered Toy Gift',
          text: 'Wooden Train Track Set Toys age 5 Boy country Canada price 38.00 midrange delivery Delivered',
        },
        {
          label: 'Delayed Late-Dec Order',
          text: 'Kids Noise-Safe Headphones Electronics age 11 Girl country USA price 62.00 premium delivery Delayed',
        },
        {
          label: 'Pending Craft Kit',
          text: 'Watercolor Paint Studio Kit Arts & Crafts age 9 Girl country UK price 34.00 midrange delivery Pending',
        },
      ];
    }

    return [
      {
        label: 'Toddler Gift (Age 2)',
        text: 'Wooden toy gift idea for 2 years old toddler, budget $30',
      },
      {
        label: 'Cozy Winter Apparel',
        text: 'Fleece Hooded Winter Parka and knitted wool sweater for age 10 Boy in Canada price 58.00 midrange',
      },
      {
        label: 'Creative Craft & Toy',
        text: 'Wooden Train Track Set and watercolor paint studio kit for age 6 Girl price 35.00 midrange',
      },
      {
        label: 'Tech & Study Gift',
        text: 'Kids Noise-Safe Headphones and adjustable ice skates for age 13 teenager price 68.00 premium',
      },
    ];
  }, [datasetFormat, targetMode]);

  const handleAnalyse = (textToRun = inputText) => {
    if (!model) return;
    const trimmed = textToRun.trim();
    if (!trimmed) return;
    const result = predictWithNaiveBayes(model, trimmed);
    setAnalysedText(trimmed);
    setPrediction(result);
  };

  const decisionSupport = useMemo(() => {
    if (!prediction || !analysedText) return null;
    return generateHolidayDecisionSupport(
      analysedText,
      prediction,
      targetMode,
      datasetFormat === 'store_10col',
    );
  }, [analysedText, datasetFormat, prediction, targetMode]);

  if (!model) {
    return (
      <div className="rounded-xl border border-[#E2DDD2] bg-[#FFFDF9] p-6 text-center text-sm text-[#525E58]">
        Please train the Multinomial Naive Bayes model in Step 2 before testing gift ideas.
      </div>
    );
  }

  const [class0, class1] = model.classes;

  return (
    <section className="space-y-6" aria-labelledby="step4-heading">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2
            id="step4-heading"
            className="font-display text-2xl font-semibold text-[#1C2320]"
          >
            4. Holiday Gift Tester &amp; Decision Support
          </h2>
          <p className="mt-1 text-sm text-[#525E58]">
            Test any Christmas gift idea with your trained Naive Bayes model, inspect word-level
            likelihood evidence, and review separate rule-based holiday shopping advice.
          </p>
        </div>

        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#D4CEC0] bg-[#FFFDF9] px-4 py-2.5 text-sm font-medium text-[#1C2320] transition-colors hover:bg-[#F1EDE4] cursor-pointer whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Evaluation
        </button>
      </div>

      {/* Input Composer */}
      <div className="rounded-xl border border-[#E2DDD2] bg-[#FFFDF9] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <label
            htmlFor="gift-idea-textarea"
            className="font-display text-lg font-semibold text-[#1C2320]"
          >
            Describe a Christmas Gift Idea or Order Scenario
          </label>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-[#5A655F]">Sample prompts:</span>
            {samplePrompts.map((sample) => (
              <button
                key={sample.label}
                type="button"
                onClick={() => {
                  setInputText(sample.text);
                  handleAnalyse(sample.text);
                }}
                className="rounded-md border border-[#D4CEC0] bg-[#F7F5F0] px-2.5 py-1 text-xs font-medium text-[#1C2320] transition-colors hover:border-[#184E3B] hover:bg-[#F3F8F5] cursor-pointer"
              >
                {sample.label}
              </button>
            ))}
          </div>
        </div>

        <textarea
          id="gift-idea-textarea"
          rows={3}
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Example: Wooden train track set and illustrated storybook for a 5 year old boy, $35 budget, delivered before Dec 18..."
          className="mt-3 w-full rounded-lg border border-[#D4CEC0] bg-[#F7F5F0] p-3.5 text-sm text-[#1C2320] placeholder:text-[#7D8580] focus:border-[#184E3B] focus:bg-[#FFFDF9] focus:outline-none"
        />

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-[#5A655F]">
            Uses only the {model.vocabSize}-word vocabulary and Laplace likelihoods learned in Step
            2.
          </p>

          <button
            type="button"
            disabled={inputText.trim().length === 0}
            onClick={() => handleAnalyse()}
            className={`inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
              inputText.trim().length > 0
                ? 'bg-[#A41C2B] text-[#FBF9F5] hover:bg-[#8B1522] cursor-pointer'
                : 'bg-[#E5E0D5] text-[#848A86] cursor-not-allowed'
            }`}
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            Analyse Gift Idea
          </button>
        </div>
      </div>

      {/* Results Area: Strictly Separated ML Prediction vs Rule-Based Decision Support */}
      {prediction && decisionSupport && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT: Statistical ML Model Prediction & Word Evidence */}
          <div className="lg:col-span-6 rounded-xl border border-[#184E3B]/30 bg-[#FFFDF9] p-5 sm:p-6 space-y-5">
            <div className="flex items-start justify-between gap-3 border-b border-[#E8E4DA] pb-4">
              <div>
                <div className="text-xs font-mono text-[#184E3B]">
                  Statistical Output · Multinomial Naive Bayes
                </div>
                <h3 className="mt-1 font-display text-xl font-semibold text-[#1C2320]">
                  Predicted Class:{' '}
                  <span
                    className={
                      prediction.predictedClass === class1
                        ? 'text-[#A41C2B]'
                        : 'text-[#184E3B]'
                    }
                  >
                    {prediction.predictedClass}
                  </span>
                </h3>
              </div>

              <div className="text-right font-mono tabular-nums">
                <div className="text-xs text-[#5A655F]">Est. Probability</div>
                <div className="text-2xl font-semibold text-[#1C2320]">
                  {(prediction.probabilities[prediction.predictedClass] * 100).toFixed(1)}%
                </div>
              </div>
            </div>

            {/* Class Probability Bars */}
            <div className="space-y-3">
              {[class0, class1].map((cls, idx) => {
                const prob = prediction.probabilities[cls] ?? 0;
                const isWinner = cls === prediction.predictedClass;
                return (
                  <div key={cls} className="space-y-1">
                    <div className="flex items-center justify-between text-xs sm:text-sm">
                      <span
                        className={`font-medium ${
                          isWinner ? 'text-[#1C2320] font-semibold' : 'text-[#5A655F]'
                        }`}
                      >
                        {cls} {isWinner ? '(Predicted)' : ''}
                      </span>
                      <span className="font-mono tabular-nums text-[#1C2320]">
                        {(prob * 100).toFixed(1)}%
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#EFECE3]">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          idx === 1 ? 'bg-[#A41C2B]' : 'bg-[#184E3B]'
                        }`}
                        style={{ width: `${Math.max(prob * 100, 2)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Explicit Uncalibrated Probability Disclaimer */}
            <div className="flex items-start gap-2.5 rounded-lg border border-[#B9831D]/35 bg-[#FBF3DF]/60 p-3.5 text-xs leading-relaxed text-[#4E3B10]">
              <Info className="h-4 w-4 text-[#8F6211] shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <strong>Uncalibrated Probability Note:</strong> Because Multinomial Naive Bayes
                assumes every word appears independently of every other word, its posterior scores
                are <em>uncalibrated estimates</em> (often pushed toward 0% or 100%) rather than
                calibrated real-world probabilities.
              </div>
            </div>

            {/* Fallback notice if no known words */}
            {prediction.usedPriorFallback && (
              <div className="flex items-start gap-2.5 rounded-lg border border-[#A41C2B]/30 bg-[#FDF5F5] p-3.5 text-xs text-[#8B1522]">
                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  None of the words in your input appeared in the training vocabulary, so the model
                  fell back to the baseline class priors. Try including descriptive gift words from
                  your dataset domain.
                </div>
              </div>
            )}

            {/* Highlighted Input Text */}
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-sm font-semibold text-[#1C2320]">
                  Influential Words in Your Input
                </h4>
                <div className="flex items-center gap-3 text-[11px] text-[#5A655F]">
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2.5 w-2.5 rounded-xs bg-[#184E3B]/25 border border-[#184E3B]/40" />
                    Supports {prediction.predictedClass}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2.5 w-2.5 rounded-xs bg-[#A41C2B]/20 border border-[#A41C2B]/40" />
                    Pulls toward {prediction.otherClass}
                  </span>
                </div>
              </div>

              <div className="mt-2 rounded-lg border border-[#E2DDD2] bg-[#F7F5F0]/75 p-3.5 text-sm leading-relaxed text-[#1C2320]">
                {renderHighlightedInput(
                  analysedText,
                  prediction.contributions,
                  prediction.predictedClass,
                )}
              </div>
            </div>

            {/* Ranked Token Evidence Table */}
            {prediction.contributions.length > 0 && (
              <div>
                <h4 className="text-sm font-semibold text-[#1C2320]">
                  Learned Word Likelihood Contributions
                </h4>
                <div className="mt-2 overflow-x-auto rounded-lg border border-[#E2DDD2]">
                  <table className="min-w-full divide-y divide-[#E2DDD2] text-left text-xs">
                    <thead className="bg-[#F7F5F0] text-[#434D48]">
                      <tr>
                        <th className="px-3 py-2 font-semibold">Word</th>
                        <th className="px-3 py-2 font-semibold">Supports</th>
                        <th className="px-3 py-2 font-semibold text-right">Log Ratio Δ</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EDE9DF] bg-[#FFFDF9] font-mono tabular-nums">
                      {prediction.contributions.slice(0, 8).map((c) => (
                        <tr key={c.token}>
                          <td className="px-3 py-1.5 font-medium text-[#1C2320]">
                            {c.token}
                            {c.countInInput > 1 ? ` ×${c.countInInput}` : ''}
                          </td>
                          <td
                            className={`px-3 py-1.5 font-sans font-medium ${
                              c.supportsClass === prediction.predictedClass
                                ? 'text-[#184E3B]'
                                : 'text-[#A41C2B]'
                            }`}
                          >
                            {c.supportsClass}
                          </td>
                          <td className="px-3 py-1.5 text-right text-[#1C2320]">
                            {c.weightedContribution >= 0 ? '+' : ''}
                            {c.weightedContribution.toFixed(3)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>

          {/* RIGHT: Separate Rule-Based Holiday Decision Support & Gift Advice */}
          <div className="lg:col-span-6 rounded-xl border border-[#B9831D]/45 bg-[#FFFDF9] p-5 sm:p-6 space-y-5">
            <div className="flex items-start gap-3 border-b border-[#E8E4DA] pb-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#A41C2B] text-[#FBF9F5]">
                <Gift className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <div className="text-xs font-mono text-[#8F6211]">
                  Rule-Based Advisor · Separate from ML Classifier
                </div>
                <h3 className="mt-0.5 font-display text-xl font-semibold text-[#1C2320]">
                  Holiday Decision Support &amp; Gift Advice
                </h3>
              </div>
            </div>

            {/* Uncertainty / Delivery Guarantee Warning */}
            <div className="flex items-start gap-2.5 rounded-lg border border-[#A41C2B]/35 bg-[#FDF5F5] p-3.5 text-xs leading-relaxed text-[#8B1522]">
              <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
              <div>{decisionSupport.uncertaintyWarning}</div>
            </div>

            {/* Tailored Guidance */}
            <div>
              <h4 className="text-sm font-semibold text-[#1C2320]">
                {decisionSupport.summaryHeadline}
              </h4>

              {decisionSupport.detectedSignals.length > 0 && (
                <p className="mt-1 text-xs text-[#5A655F]">
                  Context cues noticed: {decisionSupport.detectedSignals.join(' · ')}
                </p>
              )}

              <ul className="mt-3 space-y-2.5">
                {decisionSupport.tailoredTips.map((tip, i) => (
                  <li
                    key={i}
                    className="rounded-lg border border-[#E8E4DA] bg-[#F7F5F0]/75 p-3 text-xs sm:text-sm leading-relaxed text-[#2E3833]"
                  >
                    {tip}
                  </li>
                ))}
              </ul>
            </div>

            {/* Suggested Gift Ideas (Rule-Based) */}
            <div className="border-t border-[#E8E4DA] pt-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h4 className="text-sm font-semibold text-[#1C2320]">
                  Suggested Gift Ideas (Rule-Based)
                </h4>
                <span className="text-[11px] font-mono text-[#8F6211]">
                  {decisionSupport.suggestedGiftIdeas.ruleLabel}
                </span>
              </div>

              <div className="mt-1.5 text-xs text-[#5A655F] space-y-1">
                <div>
                  <strong>Recipient Match:</strong>{' '}
                  {decisionSupport.suggestedGiftIdeas.audienceLabel}
                </div>
                <div>{decisionSupport.suggestedGiftIdeas.budgetTierNote}</div>
              </div>

              <div className="mt-3 space-y-2.5">
                {decisionSupport.suggestedGiftIdeas.ideas.map((idea) => (
                  <div
                    key={idea.title}
                    className="rounded-lg border border-[#E2DDD2] bg-[#F7F5F0]/65 p-3"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="text-xs sm:text-sm font-semibold text-[#123528]">
                        {idea.title}
                      </span>
                      <span className="text-[11px] font-mono text-[#5A655F]">
                        {idea.categoryHint}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[#333D38]">{idea.rationale}</p>
                    <p className="mt-1.5 text-[11px] leading-relaxed text-[#8B1522] font-medium">
                      {idea.safetyOrBudgetNote}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Pre-Purchase Verification Checklist */}
            <div className="border-t border-[#E8E4DA] pt-4">
              <div className="flex items-center gap-2">
                <CheckSquare className="h-4 w-4 text-[#184E3B]" aria-hidden="true" />
                <h4 className="text-sm font-semibold text-[#1C2320]">
                  Pre-Purchase Holiday Verification Checklist
                </h4>
              </div>

              <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
                {decisionSupport.verificationChecklist.map((item) => (
                  <div
                    key={item.title}
                    className="rounded-lg border border-[#E2DDD2] bg-[#F7F5F0]/60 p-3"
                  >
                    <div className="text-xs font-semibold text-[#123528]">{item.title}</div>
                    <p className="mt-1 text-xs leading-relaxed text-[#434D48]">{item.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Bottom Navigation */}
      <div className="flex items-center justify-start pt-2">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#D4CEC0] bg-[#FFFDF9] px-4 py-2.5 text-sm font-medium text-[#1C2320] transition-colors hover:bg-[#F1EDE4] cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Model Evaluation
        </button>
      </div>
    </section>
  );
}
