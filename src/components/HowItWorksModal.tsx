import { useEffect } from 'react';
import { BookOpen, CheckCircle2, Gift, Scale, Sparkles, TreePine, X } from 'lucide-react';

interface HowItWorksModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const WORKFLOW_STAGES = [
  {
    step: '01',
    title: 'Dataset Upload, Target Mapping & Cleaning',
    Icon: TreePine,
    description:
      'Upload either a 2-column "text, label" CSV/TSV or the 10-column Samuel-Gift-Store-Data CSV. For 10-column store records, choose between predicting Gift Direction (Everyday Utility vs. Play & Keepsake) or Recipient Satisfaction (Happy vs. Not Happy). GiftAngle synthesizes descriptive text strictly from non-target attributes to avoid target leakage, then audits missing values and duplicate rows.',
  },
  {
    step: '02',
    title: 'Text Preprocessing & Bag of Words',
    Icon: BookOpen,
    description:
      'Every record is lowercased, stripped of punctuation, split into word tokens, and filtered against common English stopwords. Bag of Words turns each cleaned token list into numerical word-frequency counts so a mathematical classifier can learn patterns directly from text.',
  },
  {
    step: '03',
    title: 'Stratified 80/20 Split & Multinomial Naive Bayes',
    Icon: Sparkles,
    description:
      'Records are split reproducibly into 80% Training and 20% Testing while preserving class proportions. The vocabulary is built strictly from the 80% training split ONLY—never peeking at the test split. The model computes class log priors and word log likelihoods using Laplace smoothing (α = 1) so unseen words never collapse probabilities to zero.',
  },
  {
    step: '04',
    title: 'Held-Out Evaluation & Decision Support',
    Icon: Scale,
    description:
      'The trained model is scored on the unseen 20% test split to produce real Accuracy, Precision, Recall, F1-score, a 2×2 Confusion Matrix, and a list of actual misclassified rows. Finally, Step 4 combines the live Naive Bayes prediction (and word-level likelihood explanations) with a separate rule-based Holiday Decision Support checklist.',
  },
];

export function HowItWorksModal({ isOpen, onClose }: HowItWorksModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0C231B]/65 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="how-it-works-title"
      onClick={onClose}
    >
      <div
        className="relative max-h-[88vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-[#E2DDD2] bg-[#FFFDF9] p-6 sm:p-8 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#E2DDD2] pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#123528] text-[#E3B34C]">
              <Gift className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2
                id="how-it-works-title"
                className="font-display text-xl sm:text-2xl font-semibold text-[#1C2320]"
              >
                How GiftAngle Works
              </h2>
              <p className="text-xs sm:text-sm text-[#5A655F]">
                Transparent in-browser machine learning from raw CSV to holiday decision support
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close How It Works guide"
            className="rounded-lg border border-[#E2DDD2] p-2 text-[#4B5550] transition-colors hover:bg-[#F1EDE4] hover:text-[#1C2320] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A41C2B] cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-5 space-y-4">
          {WORKFLOW_STAGES.map((stage) => {
            const Icon = stage.Icon;
            return (
              <div
                key={stage.step}
                className="rounded-xl border border-[#E2DDD2] bg-[#F7F5F0]/70 p-4"
              >
                <div className="flex items-start gap-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#184E3B] text-[#FBF9F5]">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 text-xs font-mono text-[#8F6211]">
                      <span>Stage {stage.step}</span>
                    </div>
                    <h3 className="mt-0.5 text-base font-semibold text-[#1C2320]">
                      {stage.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#434D48]">
                      {stage.description}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-5 rounded-xl border border-[#B9831D]/35 bg-[#FBF3DF]/60 p-4">
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="h-4 w-4 text-[#8F6211] shrink-0 mt-0.5" aria-hidden="true" />
            <p className="text-xs sm:text-sm leading-relaxed text-[#4E3B10]">
              <strong>100% Client-Side & Honest Metrics:</strong> Every count, word likelihood,
              confusion matrix cell, and F1 score is calculated directly in your browser from your
              uploaded file—with zero external LLM calls and zero simulated statistics.
            </p>
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-[#A41C2B] px-5 py-2.5 text-sm font-medium text-[#FBF9F5] transition-colors hover:bg-[#8B1522] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A41C2B] cursor-pointer"
          >
            Back to Workshop
          </button>
        </div>
      </div>
    </div>
  );
}
