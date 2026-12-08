import { AlertTriangle, ArrowLeft, ArrowRight, CheckCircle2, Scale } from 'lucide-react';
import { EvaluationResult } from '../types/giftangle';

interface Step3EvaluateProps {
  evaluation: EvaluationResult | null;
  onBack: () => void;
  onNext: () => void;
}

export function Step3Evaluate({ evaluation, onBack, onNext }: Step3EvaluateProps) {
  if (!evaluation) {
    return (
      <div className="rounded-xl border border-[#E2DDD2] bg-[#FFFDF9] p-6 text-center text-sm text-[#525E58]">
        Train the Naive Bayes model in Step 2 to generate held-out test set evaluation.
      </div>
    );
  }

  const {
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
  } = evaluation;

  const isSatisfactionMode =
    positiveClass === 'Not Happy' && negativeClass === 'Happy';

  const fpExplanation = isSatisfactionMode
    ? `Model predicts "${positiveClass}" when the recipient was actually "${negativeClass}". In gift shopping, this means extra caution or double-checking a gift that would likely have gone smoothly.`
    : `Model predicts "${positiveClass}" when the order was actually "${negativeClass}". In gift selection, you might pick a toy or keepsake when a practical everyday item was expected.`;

  const fnExplanation = isSatisfactionMode
    ? `Model predicts "${negativeClass}" when the recipient was actually "${positiveClass}". In holiday gifting, this is the riskier miss—overlooking a shipping delay or mismatch that leaves someone disappointed on Christmas.`
    : `Model predicts "${negativeClass}" when the item was actually "${positiveClass}". You might buy an overly utilitarian item when the recipient was hoping for a playful toy or keepsake.`;

  return (
    <section className="space-y-6" aria-labelledby="step3-heading">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2
            id="step3-heading"
            className="font-display text-2xl font-semibold text-[#1C2320]"
          >
            3. Model Evaluation (20% Held-Out Test Set)
          </h2>
          <p className="mt-1 text-sm text-[#525E58]">
            Real metrics computed on the <span className="font-mono">{totalTestCount}</span> unseen
            test records, treating <strong>{positiveClass}</strong> as the Positive class.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#D4CEC0] bg-[#FFFDF9] px-4 py-2.5 text-sm font-medium text-[#1C2320] transition-colors hover:bg-[#F1EDE4] cursor-pointer whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back
          </button>

          <button
            type="button"
            onClick={onNext}
            className="inline-flex items-center gap-2 rounded-lg bg-[#A41C2B] px-5 py-2.5 text-sm font-medium text-[#FBF9F5] transition-colors hover:bg-[#8B1522] cursor-pointer whitespace-nowrap shrink-0"
          >
            Next → Holiday Gift Tester
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* 4 Core Evaluation Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-[#E2DDD2] bg-[#FFFDF9] p-4 sm:p-5">
          <div className="text-xs font-medium text-[#5A655F]">Accuracy</div>
          <div className="mt-1 font-mono text-2xl sm:text-3xl font-semibold tabular-nums text-[#123528]">
            {(accuracy * 100).toFixed(1)}%
          </div>
          <div className="mt-1 text-xs font-mono tabular-nums text-[#5A655F]">
            ({tp + tn} / {totalTestCount} correct)
          </div>
        </div>

        <div className="rounded-xl border border-[#E2DDD2] bg-[#FFFDF9] p-4 sm:p-5">
          <div className="text-xs font-medium text-[#5A655F]">
            Precision ({positiveClass})
          </div>
          <div className="mt-1 font-mono text-2xl sm:text-3xl font-semibold tabular-nums text-[#1C2320]">
            {(precision * 100).toFixed(1)}%
          </div>
          <div className="mt-1 text-xs font-mono tabular-nums text-[#5A655F]">
            TP / (TP + FP) = {tp}/{tp + fp}
          </div>
        </div>

        <div className="rounded-xl border border-[#E2DDD2] bg-[#FFFDF9] p-4 sm:p-5">
          <div className="text-xs font-medium text-[#5A655F]">
            Recall ({positiveClass})
          </div>
          <div className="mt-1 font-mono text-2xl sm:text-3xl font-semibold tabular-nums text-[#1C2320]">
            {(recall * 100).toFixed(1)}%
          </div>
          <div className="mt-1 text-xs font-mono tabular-nums text-[#5A655F]">
            TP / (TP + FN) = {tp}/{tp + fn}
          </div>
        </div>

        <div className="rounded-xl border border-[#E2DDD2] bg-[#FFFDF9] p-4 sm:p-5">
          <div className="text-xs font-medium text-[#5A655F]">F1-Score</div>
          <div className="mt-1 font-mono text-2xl sm:text-3xl font-semibold tabular-nums text-[#A41C2B]">
            {(f1Score * 100).toFixed(1)}%
          </div>
          <div className="mt-1 text-xs font-mono tabular-nums text-[#5A655F]">
            Harmonic mean (P &amp; R)
          </div>
        </div>
      </div>

      {/* 2x2 Confusion Matrix + FP vs FN Explanation */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 rounded-xl border border-[#E2DDD2] bg-[#FFFDF9] p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-lg font-semibold text-[#1C2320]">
              2×2 Confusion Matrix
            </h3>
            <span className="text-xs font-mono tabular-nums text-[#5A655F]">
              Positive: {positiveClass} · Negative: {negativeClass}
            </span>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full border-collapse text-center text-xs sm:text-sm">
              <thead>
                <tr>
                  <th className="p-2 text-left text-xs text-[#5A655F]" aria-label="Matrix corner" />
                  <th
                    colSpan={2}
                    className="border-b border-[#E2DDD2] pb-2 text-xs font-semibold text-[#434D48]"
                  >
                    Model Predicted Class
                  </th>
                </tr>
                <tr className="text-xs text-[#434D48]">
                  <th className="p-2 text-left font-semibold">Actual Class</th>
                  <th className="p-2.5 font-semibold border border-[#E2DDD2] bg-[#F7F5F0]">
                    Predicted: {negativeClass} (Neg)
                  </th>
                  <th className="p-2.5 font-semibold border border-[#E2DDD2] bg-[#F7F5F0]">
                    Predicted: {positiveClass} (Pos)
                  </th>
                </tr>
              </thead>
              <tbody className="font-mono tabular-nums">
                <tr>
                  <th className="p-2.5 text-left text-xs font-sans font-semibold border border-[#E2DDD2] bg-[#F7F5F0] text-[#434D48]">
                    Actual: {negativeClass} (Neg)
                  </th>
                  <td className="border border-[#E2DDD2] bg-[#F3F8F5] p-4">
                    <div className="text-[11px] font-sans font-semibold text-[#184E3B]">
                      True Negative (TN)
                    </div>
                    <div className="mt-1 text-2xl font-semibold text-[#123528]">{tn}</div>
                  </td>
                  <td className="border border-[#E2DDD2] bg-[#FBF3DF]/65 p-4">
                    <div className="text-[11px] font-sans font-semibold text-[#8F6211]">
                      False Positive (FP)
                    </div>
                    <div className="mt-1 text-2xl font-semibold text-[#8F6211]">{fp}</div>
                  </td>
                </tr>
                <tr>
                  <th className="p-2.5 text-left text-xs font-sans font-semibold border border-[#E2DDD2] bg-[#F7F5F0] text-[#434D48]">
                    Actual: {positiveClass} (Pos)
                  </th>
                  <td className="border border-[#E2DDD2] bg-[#FDF5F5] p-4">
                    <div className="text-[11px] font-sans font-semibold text-[#A41C2B]">
                      False Negative (FN)
                    </div>
                    <div className="mt-1 text-2xl font-semibold text-[#A41C2B]">{fn}</div>
                  </td>
                  <td className="border border-[#E2DDD2] bg-[#F3F8F5] p-4">
                    <div className="text-[11px] font-sans font-semibold text-[#184E3B]">
                      True Positive (TP)
                    </div>
                    <div className="mt-1 text-2xl font-semibold text-[#123528]">{tp}</div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* FP vs FN Holiday Explanation */}
        <div className="lg:col-span-5 rounded-xl border border-[#E2DDD2] bg-[#FFFDF9] p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2">
              <Scale className="h-5 w-5 text-[#B9831D]" aria-hidden="true" />
              <h3 className="font-display text-lg font-semibold text-[#1C2320]">
                False Positives vs. False Negatives
              </h3>
            </div>
            <p className="mt-1.5 text-xs text-[#5A655F]">
              Why different error types carry different holiday gifting trade-offs:
            </p>

            <div className="mt-4 space-y-3">
              <div className="rounded-lg border border-[#B9831D]/35 bg-[#FBF3DF]/55 p-3.5">
                <div className="flex items-center justify-between text-xs font-semibold text-[#8F6211]">
                  <span>False Positive (FP)</span>
                  <span className="font-mono tabular-nums">{fp} case(s)</span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#434D48]">{fpExplanation}</p>
              </div>

              <div className="rounded-lg border border-[#A41C2B]/30 bg-[#FDF5F5] p-3.5">
                <div className="flex items-center justify-between text-xs font-semibold text-[#A41C2B]">
                  <span>False Negative (FN)</span>
                  <span className="font-mono tabular-nums">{fn} case(s)</span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#434D48]">{fnExplanation}</p>
              </div>
            </div>
          </div>

          <p className="mt-4 text-xs text-[#5A655F]">
            Recall measures how few False Negatives slipped past; Precision measures how clean the
            Positive predictions are against False Positives.
          </p>
        </div>
      </div>

      {/* Actual Misclassified Test Records */}
      <div className="rounded-xl border border-[#E2DDD2] bg-[#FFFDF9] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-lg font-semibold text-[#1C2320]">
              Misclassified Held-Out Test Records
            </h3>
            <p className="text-xs text-[#5A655F]">
              Every test-set record where the model&rsquo;s prediction disagreed with the true label.
            </p>
          </div>
          <span className="font-mono text-xs tabular-nums text-[#5A655F]">
            {misclassified.length} misclassified / {totalTestCount} tested
          </span>
        </div>

        {misclassified.length === 0 ? (
          <div className="mt-4 flex items-center gap-2.5 rounded-lg border border-[#184E3B]/30 bg-[#F3F8F5] p-4 text-sm text-[#184E3B]">
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              Zero test records were misclassified on this 20% split. Keep in mind that small test
              splits can still miss unseen real-world gift descriptions.
            </span>
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto rounded-lg border border-[#E2DDD2]">
            <table className="min-w-full divide-y divide-[#E2DDD2] text-left text-xs sm:text-sm">
              <thead className="bg-[#F7F5F0] text-[#434D48]">
                <tr>
                  <th className="px-3 py-2.5 font-semibold w-14">Row</th>
                  <th className="px-3 py-2.5 font-semibold">Test Input Text</th>
                  <th className="px-3 py-2.5 font-semibold whitespace-nowrap">Actual</th>
                  <th className="px-3 py-2.5 font-semibold whitespace-nowrap">Predicted</th>
                  <th className="px-3 py-2.5 font-semibold text-right whitespace-nowrap">
                    Est. Prob
                  </th>
                  <th className="px-3 py-2.5 font-semibold">Matched Vocab Tokens</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDE9DF] bg-[#FFFDF9]">
                {misclassified.map((item) => (
                  <tr key={item.id} className="hover:bg-[#FDF5F5]/40">
                    <td className="px-3 py-2.5 font-mono tabular-nums text-[#5A655F]">
                      #{item.id}
                    </td>
                    <td className="px-3 py-2.5 text-[#1C2320] max-w-md">{item.text}</td>
                    <td className="px-3 py-2.5 font-medium text-[#184E3B] whitespace-nowrap">
                      {item.actualLabel}
                    </td>
                    <td className="px-3 py-2.5 font-medium text-[#A41C2B] whitespace-nowrap">
                      <span className="inline-flex items-center gap-1">
                        <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                        {item.predictedLabel}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono tabular-nums text-[#1C2320]">
                      {(item.predictedProbability * 100).toFixed(1)}%
                    </td>
                    <td className="px-3 py-2.5 font-mono text-xs text-[#5A655F]">
                      {item.matchedTokens.length > 0
                        ? item.matchedTokens.join(', ')
                        : '(prior fallback)'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Bottom Navigation */}
      <div className="flex items-center justify-between pt-2">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#D4CEC0] bg-[#FFFDF9] px-4 py-2.5 text-sm font-medium text-[#1C2320] transition-colors hover:bg-[#F1EDE4] cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Train Model
        </button>

        <button
          type="button"
          onClick={onNext}
          className="inline-flex items-center gap-2 rounded-lg bg-[#A41C2B] px-5 py-2.5 text-sm font-medium text-[#FBF9F5] transition-colors hover:bg-[#8B1522] cursor-pointer"
        >
          Next → Holiday Gift Tester
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
