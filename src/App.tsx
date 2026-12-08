import { useMemo, useState } from 'react';
import { Header } from './components/Header';
import { HowItWorksModal } from './components/HowItWorksModal';
import { Step1Dataset } from './components/Step1Dataset';
import { Step2Train } from './components/Step2Train';
import { Step3Evaluate } from './components/Step3Evaluate';
import { Step4Tester } from './components/Step4Tester';
import { StepperWizard, WizardStep } from './components/StepperWizard';
import { cleanDatasetRecords, parseDatasetContent } from './ml/csvParser';
import { evaluateNaiveBayesModel } from './ml/evaluation';
import { stratifiedTrainTestSplit, trainMultinomialNaiveBayes } from './ml/naiveBayes';
import {
  EvaluationResult,
  ParsedDatasetResult,
  SplitSummary,
  TargetMode,
  TrainedNaiveBayesModel,
} from './types/giftangle';

export default function App() {
  const [currentStep, setCurrentStep] = useState<WizardStep>(1);
  const [isHowItWorksOpen, setIsHowItWorksOpen] = useState(false);

  const [rawUpload, setRawUpload] = useState<{ content: string; fileName: string } | null>(null);
  const [targetMode, setTargetMode] = useState<TargetMode>('direction');
  const [dataset, setDataset] = useState<ParsedDatasetResult | null>(null);

  const [trainedModel, setTrainedModel] = useState<TrainedNaiveBayesModel | null>(null);
  const [evaluation, setEvaluation] = useState<EvaluationResult | null>(null);

  const isDatasetValid = Boolean(
    dataset &&
      !dataset.validationError &&
      dataset.records.filter((r) => !r.hasMissing && r.text && r.label).length >= 2 &&
      dataset.classDistribution.length >= 2,
  );

  // Recompute stratified 80/20 split whenever cleaned/usable records change
  const splitSummary: SplitSummary | null = useMemo(() => {
    if (!dataset || !isDatasetValid) return null;
    const usableRecords = dataset.records.filter(
      (r) => !r.hasMissing && r.text.trim().length > 0 && r.label.trim().length > 0,
    );
    if (usableRecords.length < 2) return null;
    return stratifiedTrainTestSplit(usableRecords, 2026);
  }, [dataset, isDatasetValid]);

  const handleUploadRawContent = (content: string, fileName: string, mode: TargetMode) => {
    setRawUpload({ content, fileName });
    const parsed = parseDatasetContent(content, fileName, mode);
    setDataset(parsed);
    setTrainedModel(null);
    setEvaluation(null);
  };

  const handleChangeTargetMode = (nextMode: TargetMode) => {
    setTargetMode(nextMode);
    if (rawUpload) {
      const reparsed = parseDatasetContent(rawUpload.content, rawUpload.fileName, nextMode);
      setDataset(reparsed);
      setTrainedModel(null);
      setEvaluation(null);
    }
  };

  const handleCleanDataset = () => {
    if (!dataset) return;
    const cleaned = cleanDatasetRecords(dataset);
    setDataset(cleaned);
    setTrainedModel(null);
    setEvaluation(null);
  };

  const handleTrainModel = () => {
    if (!splitSummary) return;
    const model = trainMultinomialNaiveBayes(splitSummary, 1);
    const evalResult = evaluateNaiveBayesModel(model, splitSummary.testRecords);
    setTrainedModel(model);
    setEvaluation(evalResult);
  };

  const unlockedSteps: Record<WizardStep, boolean> = {
    1: true,
    2: isDatasetValid,
    3: Boolean(trainedModel && evaluation),
    4: Boolean(trainedModel && evaluation),
  };

  const completedSteps: Record<WizardStep, boolean> = {
    1: isDatasetValid && currentStep > 1,
    2: Boolean(trainedModel),
    3: Boolean(evaluation) && currentStep > 3,
    4: false,
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F5F0] text-[#1C2320]">
      <Header onOpenHowItWorks={() => setIsHowItWorksOpen(true)} />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        <StepperWizard
          currentStep={currentStep}
          unlockedSteps={unlockedSteps}
          completedSteps={completedSteps}
          onSelectStep={(step) => {
            if (unlockedSteps[step]) {
              setCurrentStep(step);
            }
          }}
        />

        {currentStep === 1 && (
          <Step1Dataset
            dataset={dataset}
            targetMode={targetMode}
            onUploadRawContent={handleUploadRawContent}
            onChangeTargetMode={handleChangeTargetMode}
            onCleanDataset={handleCleanDataset}
            onNext={() => {
              if (isDatasetValid) setCurrentStep(2);
            }}
          />
        )}

        {currentStep === 2 && (
          <Step2Train
            splitSummary={splitSummary}
            trainedModel={trainedModel}
            onTrainModel={handleTrainModel}
            onBack={() => setCurrentStep(1)}
            onNext={() => {
              if (trainedModel && evaluation) setCurrentStep(3);
            }}
          />
        )}

        {currentStep === 3 && (
          <Step3Evaluate
            evaluation={evaluation}
            onBack={() => setCurrentStep(2)}
            onNext={() => {
              if (evaluation) setCurrentStep(4);
            }}
          />
        )}

        {currentStep === 4 && (
          <Step4Tester
            model={trainedModel}
            targetMode={targetMode}
            datasetFormat={dataset?.format ?? 'store_10col'}
            onBack={() => setCurrentStep(3)}
          />
        )}
      </main>

      <footer className="border-t border-[#E2DDD2] bg-[#FFFDF9] py-4">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-2 text-xs text-[#5A655F]">
          <span>GiftAngle · Holiday Gift Decision Support System</span>
          <span>In-browser Multinomial Naive Bayes (Laplace α = 1) · No external AI API calls</span>
        </div>
      </footer>

      <HowItWorksModal
        isOpen={isHowItWorksOpen}
        onClose={() => setIsHowItWorksOpen(false)}
      />
    </div>
  );
}
