import { BookOpen, Gift, Info, Snowflake, TreePine } from 'lucide-react';

interface HeaderProps {
  onOpenHowItWorks: () => void;
}

const SNOWFLAKES = [
  { left: '4%', delay: '0s', duration: '9s', size: 12, opacity: 0.35 },
  { left: '12%', delay: '2.5s', duration: '11s', size: 10, opacity: 0.25 },
  { left: '22%', delay: '1.2s', duration: '10s', size: 14, opacity: 0.3 },
  { left: '34%', delay: '4s', duration: '12s', size: 11, opacity: 0.22 },
  { left: '47%', delay: '0.8s', duration: '9.5s', size: 13, opacity: 0.32 },
  { left: '58%', delay: '3.1s', duration: '11.5s', size: 10, opacity: 0.24 },
  { left: '69%', delay: '1.8s', duration: '10.5s', size: 14, opacity: 0.28 },
  { left: '81%', delay: '0.4s', duration: '8.8s', size: 12, opacity: 0.34 },
  { left: '92%', delay: '2.9s', duration: '12s', size: 11, opacity: 0.25 },
];

export function Header({ onOpenHowItWorks }: HeaderProps) {
  return (
    <header className="relative overflow-hidden bg-[#123528] text-[#FBF9F5] border-b border-[#1F634B]/40">
      {/* Subtle falling snowflake accents in header */}
      <div
        className="pointer-events-none absolute inset-0 overflow-hidden"
        aria-hidden="true"
      >
        {SNOWFLAKES.map((flake, idx) => (
          <div
            key={idx}
            className="snowflake-particle absolute top-0 text-[#FBF9F5]"
            style={{
              left: flake.left,
              animationDelay: flake.delay,
              animationDuration: flake.duration,
              opacity: flake.opacity,
            }}
          >
            <Snowflake size={flake.size} strokeWidth={1.6} />
          </div>
        ))}
      </div>

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-6 sm:py-7">
        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#A41C2B] text-[#FBF9F5] ring-1 ring-[#E3B34C]/60">
              <Gift className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#FBF9F5] whitespace-nowrap">
                  GiftAngle
                </h1>
                <TreePine className="h-4 w-4 text-[#E3B34C] shrink-0" aria-hidden="true" />
              </div>
              <p className="text-xs sm:text-sm text-[#D7E6DF]">
                Holiday Gift Decision Support System
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenHowItWorks}
            className="inline-flex items-center gap-2 rounded-lg border border-[#E3B34C]/55 bg-[#0C231B]/60 px-4 py-2 text-sm font-medium text-[#FBF9F5] transition-colors hover:bg-[#184E3B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E3B34C] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <BookOpen className="h-4 w-4 text-[#E3B34C]" aria-hidden="true" />
            How It Works
          </button>
        </div>

        {/* Purpose + Prominent Dataset Limitations Note */}
        <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-center">
            <p className="text-sm sm:text-[15px] leading-relaxed text-[#E9F1ED] max-w-2xl">
              Explore an end-to-end machine learning workshop directly in your browser: inspect and
              clean holiday gift records, train a Multinomial Naive Bayes classifier from scratch,
              audit its held-out test performance, and pair ML predictions with practical Christmas
              buying checks.
            </p>
          </div>

          <div className="lg:col-span-5 rounded-xl border border-[#E3B34C]/35 bg-[#0C231B]/65 p-3.5 sm:p-4">
            <div className="flex items-start gap-2.5">
              <Info className="h-4 w-4 text-[#E3B34C] shrink-0 mt-0.5" aria-hidden="true" />
              <div className="text-xs leading-relaxed text-[#E3ECE7]">
                <span className="font-semibold text-[#F7DC94]">Dataset Limitations: </span>
                Designed around a compact 100-row holiday gift store dataset with natural class
                imbalance across gift categories and short structured order attributes rather than
                long narrative reviews. Treat model outputs as exploratory guidance, not guarantees.
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
