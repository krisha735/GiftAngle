import React, { useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import { previewPreprocessing } from '../ml/preprocessing';
import { generateSampleStoreCsv, generateSampleTwoColCsv } from '../ml/sampleData';
import { ParsedDatasetResult, TargetMode } from '../types/giftangle';

interface Step1DatasetProps {
  dataset: ParsedDatasetResult | null;
  targetMode: TargetMode;
  onUploadRawContent: (content: string, fileName: string, mode: TargetMode) => void;
  onChangeTargetMode: (mode: TargetMode) => void;
  onCleanDataset: () => void;
  onNext: () => void;
}

function downloadCsvFile(fileName: string, content: string) {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', fileName);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function Step1Dataset({
  dataset,
  targetMode,
  onUploadRawContent,
  onChangeTargetMode,
  onCleanDataset,
  onNext,
}: Step1DatasetProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [selectedPreviewIndex, setSelectedPreviewIndex] = useState(0);
  const [customTokenizeText, setCustomTokenizeText] = useState('');

  const handleFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const content = typeof e.target?.result === 'string' ? e.target.result : '';
      setSelectedPreviewIndex(0);
      setCustomTokenizeText('');
      onUploadRawContent(content, file.name, targetMode);
    };
    reader.readAsText(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  };

  const isDatasetValid = Boolean(
    dataset && !dataset.validationError && dataset.records.length >= 2 && dataset.classDistribution.length >= 2,
  );

  const safeIndex =
    dataset && dataset.records.length > 0
      ? Math.min(selectedPreviewIndex, dataset.records.length - 1)
      : 0;

  const activePreviewText = useMemo(() => {
    if (customTokenizeText.trim().length > 0) {
      return customTokenizeText;
    }
    if (dataset && dataset.records[safeIndex]) {
      return dataset.records[safeIndex].text;
    }
    return '';
  }, [customTokenizeText, dataset, safeIndex]);

  const preprocessingPreview = useMemo(() => {
    if (!activePreviewText) return null;
    return previewPreprocessing(activePreviewText);
  }, [activePreviewText]);

  const maxBowCount = useMemo(() => {
    if (!preprocessingPreview || preprocessingPreview.bowVector.length === 0) return 1;
    return Math.max(...preprocessingPreview.bowVector.map((item) => item.count));
  }, [preprocessingPreview]);

  return (
    <section className="space-y-6" aria-labelledby="step1-heading">
      {/* Section Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2
            id="step1-heading"
            className="font-display text-2xl font-semibold text-[#1C2320]"
          >
            1. Dataset &amp; Text Preprocessing
          </h2>
          <p className="mt-1 text-sm text-[#525E58]">
            Upload a CSV or TSV holiday gift dataset, verify data quality, and inspect how raw text
            becomes Bag-of-Words features.
          </p>
        </div>

        <button
          type="button"
          disabled={!isDatasetValid}
          onClick={onNext}
          className={`inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A41C2B] whitespace-nowrap shrink-0 ${
            isDatasetValid
              ? 'bg-[#A41C2B] text-[#FBF9F5] hover:bg-[#8B1522] cursor-pointer'
              : 'bg-[#E5E0D5] text-[#848A86] cursor-not-allowed'
          }`}
        >
          Next → Train Model
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Upload Card */}
      <div className="rounded-xl border border-[#E2DDD2] bg-[#FFFDF9] p-5 sm:p-6">
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`rounded-xl border-2 border-dashed p-6 sm:p-8 text-center transition-colors ${
            isDragging
              ? 'border-[#A41C2B] bg-[#FDF5F5]'
              : 'border-[#D4CEC0] bg-[#F7F5F0]/60 hover:border-[#184E3B]/50'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,.tsv,.txt"
            className="sr-only"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleFile(file);
              e.target.value = '';
            }}
          />

          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#123528] text-[#E3B34C]">
            <Upload className="h-5 w-5" aria-hidden="true" />
          </div>

          <h3 className="mt-3 font-display text-lg font-semibold text-[#1C2320]">
            Upload Holiday Gift Dataset (.csv or .tsv)
          </h3>
          <p className="mx-auto mt-1.5 max-w-xl text-sm text-[#525E58]">
            Supports both 2-column (<code className="font-mono text-xs">text, label</code>) files
            and the 10-column Samuel-Gift-Store-Data schema (
            <code className="font-mono text-xs">
              Child_Name, Age, Gender, Country, Gift_Item, Gift_Category, Gift_Price, Delivery_Date,
              Delivery_Status, Feedback
            </code>
            ).
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 rounded-lg bg-[#A41C2B] px-5 py-2.5 text-sm font-medium text-[#FBF9F5] transition-colors hover:bg-[#8B1522] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A41C2B] cursor-pointer"
            >
              <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
              Choose CSV / TSV File
            </button>

            <button
              type="button"
              onClick={() => {
                setSelectedPreviewIndex(0);
                setCustomTokenizeText('');
                onUploadRawContent(generateSampleStoreCsv(), 'Samuel-Gift-Store-Data.csv', targetMode);
              }}
              className="inline-flex items-center gap-2 rounded-lg border border-[#184E3B]/35 bg-[#F3F8F5] px-4 py-2.5 text-sm font-medium text-[#184E3B] transition-colors hover:bg-[#E7F0EC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#184E3B] cursor-pointer"
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              Load 100-Row Store Sample
            </button>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-4 text-xs text-[#5A655F]">
            <button
              type="button"
              onClick={() =>
                downloadCsvFile('Samuel-Gift-Store-Data.csv', generateSampleStoreCsv())
              }
              className="inline-flex items-center gap-1 underline decoration-[#B9831D]/60 underline-offset-4 hover:text-[#1C2320] cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Download 10-Col Sample CSV
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() =>
                downloadCsvFile('giftangle_ready_2col.csv', generateSampleTwoColCsv())
              }
              className="inline-flex items-center gap-1 underline decoration-[#B9831D]/60 underline-offset-4 hover:text-[#1C2320] cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Download 2-Col Sample CSV
            </button>
          </div>
        </div>

        {/* Validation Error */}
        {dataset?.validationError && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2.5 rounded-lg border border-[#A41C2B]/40 bg-[#FDF5F5] p-3.5 text-sm text-[#8B1522]"
          >
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <strong>Could not validate dataset:</strong> {dataset.validationError}
            </div>
          </div>
        )}
      </div>

      {/* Empty State Prompt when no dataset is loaded */}
      {!dataset && (
        <div className="rounded-xl border border-[#E2DDD2] bg-[#FFFDF9] p-6 text-center">
          <p className="text-sm text-[#525E58]">
            Upload your CSV/TSV dataset above (or load the 100-row store sample) to unlock dataset
            statistics, missing/duplicate cleaning, tokenization preview, and Step 2 training.
          </p>
        </div>
      )}

      {/* Loaded Dataset Analysis */}
      {dataset && !dataset.validationError && (
        <>
          {/* Multi-column Target Mode Switcher */}
          {dataset.format === 'store_10col' && (
            <div className="rounded-xl border border-[#E2DDD2] bg-[#FFFDF9] p-5 sm:p-6">
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                <div>
                  <h3 className="text-base font-semibold text-[#1C2320]">
                    Multi-Column Store Target Mode
                  </h3>
                  <p className="mt-1 text-xs sm:text-sm text-[#525E58]">
                    Switch what the Naive Bayes classifier predicts from the 10-column order
                    records. Descriptive text is synthesized automatically without the target
                    column to prevent label leakage.
                  </p>
                </div>

                <div className="inline-flex flex-col sm:flex-row rounded-lg border border-[#E2DDD2] bg-[#F7F5F0] p-1 gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => onChangeTargetMode('direction')}
                    className={`rounded-md px-3.5 py-2 text-xs sm:text-sm font-medium transition-colors text-left sm:text-center cursor-pointer ${
                      targetMode === 'direction'
                        ? 'bg-[#123528] text-[#FBF9F5]'
                        : 'text-[#434D48] hover:text-[#1C2320]'
                    }`}
                  >
                    Gift Direction (Everyday Utility vs. Play &amp; Keepsake)
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeTargetMode('satisfaction')}
                    className={`rounded-md px-3.5 py-2 text-xs sm:text-sm font-medium transition-colors text-left sm:text-center cursor-pointer ${
                      targetMode === 'satisfaction'
                        ? 'bg-[#123528] text-[#FBF9F5]'
                        : 'text-[#434D48] hover:text-[#1C2320]'
                    }`}
                  >
                    Recipient Satisfaction (Happy vs. Not Happy)
                  </button>
                </div>
              </div>

              <div className="mt-3 text-xs text-[#5A655F]">
                {targetMode === 'direction' ? (
                  <span>
                    <strong>Mapping:</strong> Clothes, Electronics &amp; Sports → Everyday Utility ·
                    Toys, Arts &amp; Crafts &amp; Books → Play &amp; Keepsake
                  </span>
                ) : (
                  <span>
                    <strong>Mapping:</strong> Feedback == Happy → Happy · Neutral or Unhappy → Not
                    Happy
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Real Dataset Metrics + Class Distribution + Data Quality Audit */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Counts & Quality */}
            <div className="lg:col-span-5 rounded-xl border border-[#E2DDD2] bg-[#FFFDF9] p-5 sm:p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-[#5A655F]">
                  <span className="truncate font-mono">{dataset.fileName}</span>
                  <span>
                    {dataset.format === 'store_10col' ? '10-Column Store Schema' : '2-Column Text Schema'}
                  </span>
                </div>

                <h3 className="mt-2 font-display text-lg font-semibold text-[#1C2320]">
                  Dataset Summary &amp; Quality Audit
                </h3>

                <dl className="mt-4 grid grid-cols-3 gap-3 border-y border-[#E8E4DA] py-4">
                  <div>
                    <dt className="text-xs text-[#5A655F]">Total Records</dt>
                    <dd className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#1C2320]">
                      {dataset.records.length}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#5A655F]">Missing Rows</dt>
                    <dd
                      className={`mt-1 font-mono text-2xl font-semibold tabular-nums ${
                        dataset.missingRowCount > 0 ? 'text-[#A41C2B]' : 'text-[#184E3B]'
                      }`}
                    >
                      {dataset.missingRowCount}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#5A655F]">Duplicate Rows</dt>
                    <dd
                      className={`mt-1 font-mono text-2xl font-semibold tabular-nums ${
                        dataset.duplicateRowCount > 0 ? 'text-[#B9831D]' : 'text-[#184E3B]'
                      }`}
                    >
                      {dataset.duplicateRowCount}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                {dataset.missingRowCount > 0 || dataset.duplicateRowCount > 0 ? (
                  <>
                    <span className="text-xs text-[#8B1522]">
                      Found {dataset.missingRowCount} missing and {dataset.duplicateRowCount}{' '}
                      duplicate row(s).
                    </span>
                    <button
                      type="button"
                      onClick={onCleanDataset}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#A41C2B] px-3.5 py-2 text-xs font-medium text-[#FBF9F5] transition-colors hover:bg-[#8B1522] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A41C2B] cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Clean Missing &amp; Duplicates
                    </button>
                  </>
                ) : (
                  <div className="flex items-center gap-2 text-xs font-medium text-[#184E3B]">
                    <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>No missing values or duplicate rows detected in active records.</span>
                  </div>
                )}
              </div>
            </div>

            {/* Class Distribution */}
            <div className="lg:col-span-7 rounded-xl border border-[#E2DDD2] bg-[#FFFDF9] p-5 sm:p-6">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-lg font-semibold text-[#1C2320]">
                  Class Distribution
                </h3>
                <span className="text-xs font-mono tabular-nums text-[#5A655F]">
                  {dataset.classDistribution.length} Classes · Actual Uploaded Counts
                </span>
              </div>

              <div className="mt-4 space-y-4">
                {dataset.classDistribution.map((cls, index) => {
                  const isSecond = index === 1;
                  return (
                    <div key={cls.label} className="space-y-1.5">
                      <div className="flex items-baseline justify-between gap-4 text-sm">
                        <div className="flex items-center gap-2 font-medium text-[#1C2320]">
                          <span
                            className={`h-2.5 w-2.5 rounded-xs shrink-0 ${
                              isSecond ? 'bg-[#A41C2B]' : 'bg-[#184E3B]'
                            }`}
                            aria-hidden="true"
                          />
                          <span>{cls.label}</span>
                          <span className="text-xs font-normal text-[#5A655F]">
                            ({isSecond ? 'Positive Class in Eval' : 'Negative / Baseline Class'})
                          </span>
                        </div>
                        <div className="font-mono text-sm tabular-nums text-[#1C2320]">
                          <strong>{cls.count}</strong>{' '}
                          <span className="text-[#5A655F]">({cls.percentage.toFixed(1)}%)</span>
                        </div>
                      </div>

                      <div className="h-3 w-full overflow-hidden rounded-full bg-[#EFECE3]">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            isSecond ? 'bg-[#A41C2B]' : 'bg-[#184E3B]'
                          }`}
                          style={{ width: `${Math.max(cls.percentage, 2)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              {dataset.classDistribution.length === 2 && (
                <p className="mt-4 text-xs leading-relaxed text-[#5A655F]">
                  Notice the class ratio:{' '}
                  <strong className="text-[#1C2320]">
                    {dataset.classDistribution[0].percentage.toFixed(1)}%
                  </strong>{' '}
                  vs.{' '}
                  <strong className="text-[#1C2320]">
                    {dataset.classDistribution[1].percentage.toFixed(1)}%
                  </strong>
                  . Imbalance influences class priors and makes Precision, Recall, and F1-score in
                  Step 3 essential alongside Accuracy.
                </p>
              )}
            </div>
          </div>

          {/* Dataset Preview Table */}
          <div className="rounded-xl border border-[#E2DDD2] bg-[#FFFDF9] p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-lg font-semibold text-[#1C2320]">
                  Dataset Preview Table
                </h3>
                <p className="text-xs text-[#5A655F]">
                  Showing first {Math.min(dataset.records.length, 15)} of {dataset.records.length}{' '}
                  rows. Click any row to inspect its tokenization below.
                </p>
              </div>
            </div>

            <div className="mt-4 overflow-x-auto rounded-lg border border-[#E2DDD2]">
              <table className="min-w-full divide-y divide-[#E2DDD2] text-left text-xs sm:text-sm">
                <thead className="bg-[#F7F5F0] text-[#434D48]">
                  <tr>
                    <th className="px-3 py-2.5 font-semibold w-14">#</th>
                    {dataset.format === 'store_10col' && (
                      <>
                        <th className="px-3 py-2.5 font-semibold whitespace-nowrap">Gift Item</th>
                        <th className="px-3 py-2.5 font-semibold whitespace-nowrap">Category</th>
                        <th className="px-3 py-2.5 font-semibold whitespace-nowrap">Delivery</th>
                        <th className="px-3 py-2.5 font-semibold whitespace-nowrap">Feedback</th>
                      </>
                    )}
                    <th className="px-3 py-2.5 font-semibold">
                      {dataset.format === 'store_10col'
                        ? 'Synthesized Model Input Text'
                        : 'Text'}
                    </th>
                    <th className="px-3 py-2.5 font-semibold whitespace-nowrap">Target Label</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EDE9DF] bg-[#FFFDF9]">
                  {dataset.records.slice(0, 15).map((rec, idx) => {
                    const isSelected = idx === safeIndex && customTokenizeText.trim() === '';
                    return (
                      <tr
                        key={rec.id}
                        onClick={() => {
                          setCustomTokenizeText('');
                          setSelectedPreviewIndex(idx);
                        }}
                        className={`cursor-pointer transition-colors ${
                          isSelected ? 'bg-[#FBF3DF]/60' : 'hover:bg-[#F7F5F0]/80'
                        }`}
                      >
                        <td className="px-3 py-2 font-mono tabular-nums text-[#5A655F]">
                          {rec.id}
                        </td>
                        {dataset.format === 'store_10col' && (
                          <>
                            <td className="px-3 py-2 font-medium text-[#1C2320] whitespace-nowrap">
                              {rec.rawRow.Gift_Item || '—'}
                            </td>
                            <td className="px-3 py-2 text-[#434D48] whitespace-nowrap">
                              {rec.rawRow.Gift_Category || '—'}
                            </td>
                            <td className="px-3 py-2 text-[#434D48] whitespace-nowrap">
                              {rec.rawRow.Delivery_Status || '—'}
                            </td>
                            <td className="px-3 py-2 text-[#434D48] whitespace-nowrap">
                              {rec.rawRow.Feedback || '—'}
                            </td>
                          </>
                        )}
                        <td className="px-3 py-2 text-[#2E3833] max-w-md truncate">
                          {rec.text || <span className="text-[#A41C2B]">Missing</span>}
                        </td>
                        <td className="px-3 py-2 font-medium whitespace-nowrap">
                          <span
                            className={
                              rec.label === dataset.classDistribution[1]?.label
                                ? 'text-[#A41C2B]'
                                : 'text-[#184E3B]'
                            }
                          >
                            {rec.label || 'Missing'}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Live Text Preprocessing, Tokenization & Bag of Words */}
          {preprocessingPreview && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* Step-by-Step Preprocessing */}
              <div className="lg:col-span-7 rounded-xl border border-[#E2DDD2] bg-[#FFFDF9] p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-display text-lg font-semibold text-[#1C2320]">
                      Live Preprocessing &amp; Tokenization Preview
                    </h3>
                    <p className="text-xs text-[#5A655F]">
                      Inspect Row #{dataset.records[safeIndex]?.id ?? 1} or type custom text to watch
                      each step in real time.
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <label htmlFor="preview-row-select" className="text-xs text-[#5A655F]">
                      Row:
                    </label>
                    <select
                      id="preview-row-select"
                      value={safeIndex}
                      onChange={(e) => {
                        setCustomTokenizeText('');
                        setSelectedPreviewIndex(Number(e.target.value));
                      }}
                      className="rounded-md border border-[#D4CEC0] bg-[#F7F5F0] px-2.5 py-1 text-xs font-mono text-[#1C2320] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#184E3B]"
                    >
                      {dataset.records.slice(0, 30).map((r, i) => (
                        <option key={r.id} value={i}>
                          Row #{r.id}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="mt-3">
                  <label htmlFor="custom-preprocess-input" className="sr-only">
                    Test custom text preprocessing
                  </label>
                  <input
                    id="custom-preprocess-input"
                    type="text"
                    value={customTokenizeText}
                    onChange={(e) => setCustomTokenizeText(e.target.value)}
                    placeholder="Optional: type any phrase here to test live tokenization..."
                    className="w-full rounded-lg border border-[#D4CEC0] bg-[#F7F5F0] px-3 py-2 text-xs sm:text-sm text-[#1C2320] placeholder:text-[#7D8580] focus:border-[#184E3B] focus:bg-[#FFFDF9] focus:outline-none"
                  />
                </div>

                <div className="mt-4 space-y-3.5 text-xs sm:text-sm">
                  <div className="rounded-lg border border-[#E8E4DA] bg-[#F7F5F0]/70 p-3">
                    <div className="flex items-center justify-between gap-2 font-semibold text-[#1C2320]">
                      <span>1. Raw Input Text</span>
                      <span className="text-[11px] font-normal text-[#5A655F]">
                        Original unstructured characters
                      </span>
                    </div>
                    <p className="mt-1 font-mono text-xs text-[#333D38] break-words">
                      {preprocessingPreview.originalText}
                    </p>
                  </div>

                  <div className="rounded-lg border border-[#E8E4DA] bg-[#F7F5F0]/70 p-3">
                    <div className="flex items-center justify-between gap-2 font-semibold text-[#1C2320]">
                      <span>2. Lowercasing &amp; Punctuation Removal</span>
                      <span className="text-[11px] font-normal text-[#5A655F]">
                        Merges &ldquo;Gift&rdquo; &amp; &ldquo;gift!&rdquo; into one feature
                      </span>
                    </div>
                    <p className="mt-1 font-mono text-xs text-[#184E3B] break-words">
                      {preprocessingPreview.punctuationRemoved || '(empty)'}
                    </p>
                  </div>

                  <div className="rounded-lg border border-[#E8E4DA] bg-[#F7F5F0]/70 p-3">
                    <div className="flex items-center justify-between gap-2 font-semibold text-[#1C2320]">
                      <span>3. Tokenization</span>
                      <span className="text-[11px] font-normal text-[#5A655F]">
                        Splits text into discrete word units ({preprocessingPreview.allTokens.length}{' '}
                        tokens)
                      </span>
                    </div>
                    <div className="mt-1.5 flex flex-wrap gap-1.5 font-mono text-xs">
                      {preprocessingPreview.allTokens.map((tok, i) => (
                        <span
                          key={`${tok}-${i}`}
                          className="rounded bg-[#FFFDF9] border border-[#DCD6C8] px-2 py-0.5 text-[#1C2320]"
                        >
                          {tok}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-lg border border-[#E8E4DA] bg-[#F7F5F0]/70 p-3">
                    <div className="flex items-center justify-between gap-2 font-semibold text-[#1C2320]">
                      <span>4. Stopword &amp; Noise Filtering</span>
                      <span className="text-[11px] font-normal text-[#5A655F]">
                        Drops common filler words so meaningful gift terms carry weight
                      </span>
                    </div>
                    <div className="mt-1.5 flex flex-wrap gap-1.5 font-mono text-xs">
                      {preprocessingPreview.filteredTokens.map((tok, i) => (
                        <span
                          key={`${tok}-${i}`}
                          className="rounded bg-[#E7F0EC] border border-[#184E3B]/25 px-2 py-0.5 text-[#123528] font-medium"
                        >
                          {tok}
                        </span>
                      ))}
                    </div>
                    {preprocessingPreview.removedStopwords.length > 0 && (
                      <p className="mt-2 text-[11px] text-[#66706A]">
                        Removed filler tokens:{' '}
                        <span className="font-mono">
                          {preprocessingPreview.removedStopwords.join(', ')}
                        </span>
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Bag of Words Visual Explanation */}
              <div className="lg:col-span-5 rounded-xl border border-[#E2DDD2] bg-[#FFFDF9] p-5 sm:p-6 flex flex-col justify-between">
                <div>
                  <h3 className="font-display text-lg font-semibold text-[#1C2320]">
                    How Bag of Words Works
                  </h3>
                  <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-[#525E58]">
                    Machine learning formulas cannot multiply raw words—they need numbers.{' '}
                    <strong>Bag of Words (BoW)</strong> collects every unique token from the
                    training set into a vocabulary dictionary and represents each record as a count
                    vector showing how often each word appears (ignoring grammar order).
                  </p>

                  <div className="mt-4 rounded-lg border border-[#E2DDD2] overflow-hidden">
                    <div className="bg-[#F7F5F0] px-3 py-2 text-xs font-semibold text-[#434D48] flex justify-between">
                      <span>Token Feature</span>
                      <span>Frequency Count</span>
                    </div>
                    <div className="divide-y divide-[#EDE9DF] max-h-64 overflow-y-auto">
                      {preprocessingPreview.bowVector.length === 0 ? (
                        <div className="px-3 py-4 text-xs text-[#66706A]">
                          No informative tokens remain after filtering.
                        </div>
                      ) : (
                        preprocessingPreview.bowVector.map((entry) => (
                          <div
                            key={entry.token}
                            className="px-3 py-2 flex items-center justify-between gap-3 text-xs"
                          >
                            <span className="font-mono font-medium text-[#1C2320] w-28 truncate">
                              {entry.token}
                            </span>
                            <div className="flex-1 h-2 rounded-full bg-[#EFECE3] overflow-hidden">
                              <div
                                className="h-full rounded-full bg-[#B9831D]"
                                style={{ width: `${(entry.count / maxBowCount) * 100}%` }}
                              />
                            </div>
                            <span className="font-mono tabular-nums font-semibold text-[#1C2320] w-6 text-right">
                              {entry.count}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>

                <div className="mt-4 rounded-lg border border-[#B9831D]/30 bg-[#FBF3DF]/55 p-3 text-xs leading-relaxed text-[#4E3B10]">
                  <strong>Why word counts matter:</strong> Multinomial Naive Bayes adds up these
                  integer token frequencies across all training records in each class to learn which
                  gift words signal each category.
                </div>
              </div>
            </div>
          )}

          {/* Bottom Step Navigation */}
          <div className="flex items-center justify-end pt-2">
            <button
              type="button"
              disabled={!isDatasetValid}
              onClick={onNext}
              className={`inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A41C2B] ${
                isDatasetValid
                  ? 'bg-[#A41C2B] text-[#FBF9F5] hover:bg-[#8B1522] cursor-pointer'
                  : 'bg-[#E5E0D5] text-[#848A86] cursor-not-allowed'
              }`}
            >
              Next → Train Model
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </>
      )}
    </section>
  );
}
