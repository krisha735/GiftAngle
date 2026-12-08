import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Code2,
  Play,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { SplitSummary, TrainedNaiveBayesModel } from '../types/giftangle';

interface Step2TrainProps {
  splitSummary: SplitSummary | null;
  trainedModel: TrainedNaiveBayesModel | null;
  onTrainModel: () => void;
  onBack: () => void;
  onNext: () => void;
}

export function Step2Train({
  splitSummary,
  trainedModel,
  onTrainModel,
  onBack,
  onNext,
}: Step2TrainProps) {
  const [vocabFilter, setVocabFilter] = useState('');

  const totalSplitCount = useMemo(() => {
    if (!splitSummary) return 0;
    return splitSummary.trainRecords.length + splitSummary.testRecords.length;
  }, [splitSummary]);

  const filteredVocab = useMemo(() => {
    if (!trainedModel) return [];
    const q = vocabFilter.trim().toLowerCase();
    const list = q
      ? trainedModel.vocabularySummary.filter((v) => v.token.includes(q))
      : trainedModel.vocabularySummary;
    return list.slice(0, 40);
  }, [trainedModel, vocabFilter]);

  if (!splitSummary) {
    return (
      <div className="rounded-xl border border-[#E2DDD2] bg-[#FFFDF9] p-6 text-center text-sm text-[#525E58]">
        Please load a valid dataset in Step 1 first.
      </div>
    );
  }

  const classNames = Object.keys(splitSummary.trainClassCounts);

  return (
    <section className="space-y-6" aria-labelledby="step2-heading">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2
            id="step2-heading"
            className="font-display text-2xl font-semibold text-[#1C2320]"
          >
            2. Train Multinomial Naive Bayes Model
          </h2>
          <p className="mt-1 text-sm text-[#525E58]">
            Split data into stratified 80% Training and 20% Testing sets, build the vocabulary from
            training records only, and fit Laplace-smoothed log probabilities.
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
            disabled={!trainedModel}
            onClick={onNext}
            className={`inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
              trainedModel
                ? 'bg-[#A41C2B] text-[#FBF9F5] hover:bg-[#8B1522] cursor-pointer'
                : 'bg-[#E5E0D5] text-[#848A86] cursor-not-allowed'
            }`}
          >
            Next → Model Evaluation
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Stratified 80/20 Split & Train Action */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 rounded-xl border border-[#E2DDD2] bg-[#FFFDF9] p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-lg font-semibold text-[#1C2320]">
              Stratified 80% / 20% Train–Test Split
            </h3>
            <span className="font-mono text-xs tabular-nums text-[#5A655F]">
              Seed #{splitSummary.seed} · Total {totalSplitCount} records
            </span>
          </div>

          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-lg border border-[#184E3B]/25 bg-[#F3F8F5] p-4">
              <div className="text-xs font-medium text-[#184E3B]">80% Training Split</div>
              <div className="mt-1 font-mono text-3xl font-semibold tabular-nums text-[#123528]">
                {splitSummary.trainRecords.length}
                <span className="ml-1.5 text-xs font-normal text-[#434D48]">
                  records (
                  {totalSplitCount > 0
                    ? ((splitSummary.trainRecords.length / totalSplitCount) * 100).toFixed(1)
                    : '0'}
                  %)
                </span>
              </div>
              <div className="mt-3 space-y-1 text-xs text-[#333D38] font-mono tabular-nums">
                {classNames.map((c) => (
                  <div key={c} className="flex justify-between">
                    <span>{c}</span>
                    <strong>{splitSummary.trainClassCounts[c] ?? 0}</strong>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-lg border border-[#B9831D]/30 bg-[#FBF3DF]/55 p-4">
              <div className="text-xs font-medium text-[#8F6211]">20% Held-Out Test Split</div>
              <div className="mt-1 font-mono text-3xl font-semibold tabular-nums text-[#1C2320]">
                {splitSummary.testRecords.length}
                <span className="ml-1.5 text-xs font-normal text-[#434D48]">
                  records (
                  {totalSplitCount > 0
                    ? ((splitSummary.testRecords.length / totalSplitCount) * 100).toFixed(1)
                    : '0'}
                  %)
                </span>
              </div>
              <div className="mt-3 space-y-1 text-xs text-[#333D38] font-mono tabular-nums">
                {classNames.map((c) => (
                  <div key={c} className="flex justify-between">
                    <span>{c}</span>
                    <strong>{splitSummary.testClassCounts[c] ?? 0}</strong>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-[#E2DDD2] bg-[#F7F5F0] p-3.5 text-xs leading-relaxed text-[#434D48]">
            <ShieldCheck className="h-4 w-4 text-[#184E3B] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <strong>Zero Data Leakage Guarantee:</strong> The Bag-of-Words vocabulary is
              constructed strictly from the{' '}
              <span className="font-mono">{splitSummary.trainRecords.length}</span> training records
              only. The <span className="font-mono">{splitSummary.testRecords.length}</span> test
              records remain untouched until Step 3 evaluation.
            </div>
          </div>
        </div>

        {/* Train Trigger Card */}
        <div className="lg:col-span-5 rounded-xl border border-[#E2DDD2] bg-[#FFFDF9] p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <h3 className="font-display text-lg font-semibold text-[#1C2320]">
              Workshop Training Bench
            </h3>
            <p className="mt-1.5 text-sm text-[#525E58]">
              Train a real Multinomial Naive Bayes classifier directly in your browser using Laplace
              smoothing (<code className="font-mono text-xs">α = 1</code>) and log-probability
              arithmetic.
            </p>

            <div className="mt-5">
              <button
                type="button"
                onClick={onTrainModel}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#A41C2B] px-5 py-3 text-sm font-semibold text-[#FBF9F5] transition-colors hover:bg-[#8B1522] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A41C2B] cursor-pointer"
              >
                {trainedModel ? (
                  <>
                    <Sparkles className="h-4 w-4" aria-hidden="true" />
                    Retrain Naive Bayes Model
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4" aria-hidden="true" />
                    Train Model
                  </>
                )}
              </button>
            </div>
          </div>

          {trainedModel ? (
            <div className="mt-5 rounded-lg border border-[#184E3B]/30 bg-[#F3F8F5] p-4 space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#184E3B]">
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Model Trained at {trainedModel.trainedAt}</span>
              </div>
              <dl className="grid grid-cols-2 gap-2 pt-1 text-xs font-mono tabular-nums">
                <div>
                  <dt className="text-[#5A655F]">Vocabulary |V|</dt>
                  <dd className="text-base font-semibold text-[#1C2320]">
                    {trainedModel.vocabSize} tokens
                  </dd>
                </div>
                <div>
                  <dt className="text-[#5A655F]">Smoothing α</dt>
                  <dd className="text-base font-semibold text-[#1C2320]">{trainedModel.alpha}</dd>
                </div>
              </dl>
            </div>
          ) : (
            <div className="mt-5 rounded-lg border border-[#E2DDD2] bg-[#F7F5F0] p-4 text-xs text-[#5A655F]">
              Click <strong>Train Model</strong> to compute class priors, word likelihoods, and
              unlock Step 3 Evaluation &amp; Step 4 Gift Tester.
            </div>
          )}
        </div>
      </div>

      {/* Trained Parameters & Vocabulary Explorer */}
      {trainedModel && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Learned Priors */}
          <div className="lg:col-span-5 rounded-xl border border-[#E2DDD2] bg-[#FFFDF9] p-5 sm:p-6">
            <h3 className="font-display text-lg font-semibold text-[#1C2320]">
              Learned Class Priors &amp; Token Totals
            </h3>
            <p className="mt-1 text-xs text-[#5A655F]">
              Computed strictly from the {trainedModel.trainDocCount} training records.
            </p>

            <div className="mt-4 space-y-3">
              {trainedModel.classes.map((cls, idx) => (
                <div
                  key={cls}
                  className="rounded-lg border border-[#E2DDD2] bg-[#F7F5F0]/75 p-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-sm font-semibold ${
                        idx === 1 ? 'text-[#A41C2B]' : 'text-[#184E3B]'
                      }`}
                    >
                      {cls}
                    </span>
                    <span className="font-mono text-xs tabular-nums text-[#5A655F]">
                      {trainedModel.classDocCounts[cls]} train docs
                    </span>
                  </div>
                  <div className="mt-2 grid grid-cols-3 gap-2 text-xs font-mono tabular-nums">
                    <div>
                      <div className="text-[#5A655F]">Prior P(c)</div>
                      <div className="font-semibold text-[#1C2320]">
                        {(trainedModel.classPriors[cls] * 100).toFixed(1)}%
                      </div>
                    </div>
                    <div>
                      <div className="text-[#5A655F]">log P(c)</div>
                      <div className="font-semibold text-[#1C2320]">
                        {trainedModel.classLogPriors[cls].toFixed(3)}
                      </div>
                    </div>
                    <div>
                      <div className="text-[#5A655F]">Total Words</div>
                      <div className="font-semibold text-[#1C2320]">
                        {trainedModel.classTotalTokenCounts[cls]}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Training Vocabulary Table */}
          <div className="lg:col-span-7 rounded-xl border border-[#E2DDD2] bg-[#FFFDF9] p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-lg font-semibold text-[#1C2320]">
                  Training Vocabulary &amp; Laplace Likelihoods
                </h3>
                <p className="text-xs text-[#5A655F]">
                  Top tokens from the {trainedModel.vocabSize}-word training dictionary.
                </p>
              </div>
              <input
                type="search"
                value={vocabFilter}
                onChange={(e) => setVocabFilter(e.target.value)}
                placeholder="Filter vocabulary token..."
                aria-label="Filter vocabulary token"
                className="rounded-lg border border-[#D4CEC0] bg-[#F7F5F0] px-3 py-1.5 text-xs text-[#1C2320] placeholder:text-[#7D8580] focus:border-[#184E3B] focus:bg-[#FFFDF9] focus:outline-none"
              />
            </div>

            <div className="mt-3 overflow-x-auto rounded-lg border border-[#E2DDD2] max-h-72 overflow-y-auto">
              <table className="min-w-full divide-y divide-[#E2DDD2] text-left text-xs">
                <thead className="sticky top-0 bg-[#F7F5F0] text-[#434D48]">
                  <tr>
                    <th className="px-3 py-2 font-semibold">Token w</th>
                    <th className="px-3 py-2 font-semibold text-right">
                      Count ({trainedModel.classes[0]})
                    </th>
                    <th className="px-3 py-2 font-semibold text-right">
                      Count ({trainedModel.classes[1]})
                    </th>
                    <th className="px-3 py-2 font-semibold text-right">
                      P(w|{trainedModel.classes[0].split(' ')[0]})
                    </th>
                    <th className="px-3 py-2 font-semibold text-right">
                      P(w|{trainedModel.classes[1].split(' ')[0]})
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EDE9DF] bg-[#FFFDF9] font-mono tabular-nums">
                  {filteredVocab.map((entry) => (
                    <tr key={entry.token} className="hover:bg-[#F7F5F0]/70">
                      <td className="px-3 py-1.5 font-medium text-[#1C2320]">{entry.token}</td>
                      <td className="px-3 py-1.5 text-right text-[#184E3B]">
                        {entry.countsByClass[trainedModel.classes[0]]}
                      </td>
                      <td className="px-3 py-1.5 text-right text-[#A41C2B]">
                        {entry.countsByClass[trainedModel.classes[1]]}
                      </td>
                      <td className="px-3 py-1.5 text-right text-[#434D48]">
                        {entry.likelihoods[trainedModel.classes[0]].toFixed(4)}
                      </td>
                      <td className="px-3 py-1.5 text-right text-[#434D48]">
                        {entry.likelihoods[trainedModel.classes[1]].toFixed(4)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Beginner-Friendly Explanation & Core Formulas/Code */}
      <div className="rounded-xl border border-[#E2DDD2] bg-[#FFFDF9] p-5 sm:p-6">
        <div className="flex items-center gap-2">
          <Code2 className="h-5 w-5 text-[#184E3B]" aria-hidden="true" />
          <h3 className="font-display text-lg font-semibold text-[#1C2320]">
            How Multinomial Naive Bayes Learns from Word Counts
          </h3>
        </div>

        <p className="mt-2 text-sm leading-relaxed text-[#434D48]">
          Multinomial Naive Bayes acts like an attentive gift workshop ledger. First, it counts how
          common each outcome class is overall (<strong>Class Prior</strong>). Next, it tallies
          how often every vocabulary word appears in each class (<strong>Word Likelihood</strong>).
          Adding <code className="font-mono text-xs">+1</code> to every word count (
          <strong>Laplace Smoothing</strong>) prevents a rare word with zero count in one class from
          multiplying the entire score to zero. During prediction, we sum{' '}
          <strong>log probabilities</strong> instead of multiplying tiny decimals to avoid numeric
          underflow.
        </p>

        <div className="mt-4 grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="rounded-lg border border-[#E2DDD2] bg-[#123528] p-4 text-[#FBF9F5]">
            <div className="text-xs font-medium text-[#E3B34C]">
              Core Formulas (Laplace α = 1)
            </div>
            <pre className="mt-2 overflow-x-auto text-xs leading-relaxed font-mono text-[#E9F1ED]">
{`Prior:
  P(c) = N_c / N_train

Word Likelihood (smoothed):
  P(w | c) = (count(w, c) + 1) / (T_c + |V|)

Prediction Score (log space):
  score(c) = log(P(c)) + Σ log(P(w_i | c))`}
            </pre>
          </div>

          <div className="rounded-lg border border-[#E2DDD2] bg-[#1C2320] p-4 text-[#FBF9F5]">
            <div className="text-xs font-medium text-[#E3B34C]">
              TypeScript Implementation Pattern
            </div>
            <pre className="mt-2 overflow-x-auto text-xs leading-relaxed font-mono text-[#E2E8E4]">
{`// Training: compute log likelihoods over train vocab
const denom = classTotalTokens[c] + alpha * vocabSize;
for (const word of vocabulary) {
  const count = wordCounts[c][word] ?? 0;
  logLikelihood[c][word] = Math.log((count + alpha) / denom);
}

// Prediction: sum log prior + known token log likelihoods
let score = Math.log(prior[c]);
for (const token of knownTokens) {
  score += logLikelihood[c][token];
}`}
            </pre>
          </div>
        </div>
      </div>

      {/* Bottom Step Navigation */}
      <div className="flex items-center justify-between pt-2">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#D4CEC0] bg-[#FFFDF9] px-4 py-2.5 text-sm font-medium text-[#1C2320] transition-colors hover:bg-[#F1EDE4] cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Dataset &amp; Preprocessing
        </button>

        <button
          type="button"
          disabled={!trainedModel}
          onClick={onNext}
          className={`inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-medium transition-colors ${
            trainedModel
              ? 'bg-[#A41C2B] text-[#FBF9F5] hover:bg-[#8B1522] cursor-pointer'
              : 'bg-[#E5E0D5] text-[#848A86] cursor-not-allowed'
          }`}
        >
          Next → Model Evaluation
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
