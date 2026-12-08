import { ArrowRight, Check, Gift, Lock, Scale, Sparkles, TreePine } from 'lucide-react';

export type WizardStep = 1 | 2 | 3 | 4;

interface StepperWizardProps {
  currentStep: WizardStep;
  unlockedSteps: Record<WizardStep, boolean>;
  completedSteps: Record<WizardStep, boolean>;
  onSelectStep: (step: WizardStep) => void;
}

const STEPS: Array<{
  step: WizardStep;
  shortLabel: string;
  title: string;
  subtitle: string;
  Icon: typeof TreePine;
}> = [
  {
    step: 1,
    shortLabel: 'Step 1',
    title: 'Dataset & Preprocessing',
    subtitle: 'Upload, inspect & tokenize',
    Icon: TreePine,
  },
  {
    step: 2,
    shortLabel: 'Step 2',
    title: 'Train Naive Bayes Model',
    subtitle: '80/20 split & Laplace fit',
    Icon: Sparkles,
  },
  {
    step: 3,
    shortLabel: 'Step 3',
    title: 'Model Evaluation',
    subtitle: 'Confusion matrix & F1',
    Icon: Scale,
  },
  {
    step: 4,
    shortLabel: 'Step 4',
    title: 'Holiday Gift Tester & Decision Support',
    subtitle: 'Predict & review gift tips',
    Icon: Gift,
  },
];

export function StepperWizard({
  currentStep,
  unlockedSteps,
  completedSteps,
  onSelectStep,
}: StepperWizardProps) {
  return (
    <nav
      aria-label="Machine learning pipeline steps"
      className="rounded-xl border border-[#E2DDD2] bg-[#FFFDF9] p-3 sm:p-4"
    >
      <ol className="flex flex-col lg:flex-row lg:items-center gap-2 lg:gap-1.5">
        {STEPS.map((item, idx) => {
          const isActive = currentStep === item.step;
          const isUnlocked = unlockedSteps[item.step];
          const isCompleted = completedSteps[item.step];
          const Icon = item.Icon;

          return (
            <li
              key={item.step}
              className="flex flex-1 items-center gap-1.5 min-w-0"
            >
              <button
                type="button"
                disabled={!isUnlocked}
                onClick={() => isUnlocked && onSelectStep(item.step)}
                aria-current={isActive ? 'step' : undefined}
                className={`group flex w-full items-center gap-3 rounded-lg border px-3 py-2.5 text-left transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A41C2B] ${
                  isActive
                    ? 'border-[#A41C2B] bg-[#FDF5F5] text-[#1C2320] shadow-xs cursor-pointer'
                    : isCompleted
                      ? 'border-[#184E3B]/30 bg-[#F3F8F5] text-[#1C2320] hover:border-[#184E3B]/60 cursor-pointer'
                      : isUnlocked
                        ? 'border-[#E2DDD2] bg-[#FFFDF9] text-[#1C2320] hover:border-[#B9831D] cursor-pointer'
                        : 'border-[#E8E4DA] bg-[#F5F2EB] text-[#7D827E] cursor-not-allowed opacity-75'
                }`}
              >
                {/* Festive Ornament Badge */}
                <span className="relative flex flex-col items-center shrink-0">
                  <span
                    className={`h-1.5 w-2.5 rounded-t-sm border-x border-t ${
                      isActive
                        ? 'border-[#B9831D] bg-[#E3B34C]'
                        : isCompleted
                          ? 'border-[#B9831D] bg-[#E3B34C]'
                          : 'border-[#C9C3B6] bg-[#DDD7CA]'
                    }`}
                    aria-hidden="true"
                  />
                  <span
                    className={`flex h-8 w-8 items-center justify-center rounded-full border text-xs font-semibold transition-colors ${
                      isActive
                        ? 'border-[#E3B34C] bg-[#A41C2B] text-[#FBF9F5]'
                        : isCompleted
                          ? 'border-[#E3B34C] bg-[#184E3B] text-[#FBF9F5]'
                          : isUnlocked
                            ? 'border-[#B9831D]/50 bg-[#FBF3DF] text-[#8F6211]'
                            : 'border-[#D5CFC2] bg-[#EAE6DC] text-[#7D827E]'
                    }`}
                  >
                    {isCompleted && !isActive ? (
                      <Check className="h-4 w-4" aria-hidden="true" />
                    ) : !isUnlocked ? (
                      <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    )}
                  </span>
                </span>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#5A655F]">
                    <span className="font-mono tabular-nums">{item.shortLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {isActive
                        ? 'Active'
                        : isCompleted
                          ? 'Done'
                          : isUnlocked
                            ? 'Ready'
                            : 'Locked'}
                    </span>
                  </div>
                  <div className="truncate text-xs sm:text-[13px] font-semibold leading-snug">
                    {item.title}
                  </div>
                </div>
              </button>

              {idx < STEPS.length - 1 && (
                <ArrowRight
                  className={`hidden lg:block h-4 w-4 shrink-0 ${
                    completedSteps[item.step] ? 'text-[#184E3B]' : 'text-[#C8C2B5]'
                  }`}
                  aria-hidden="true"
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
