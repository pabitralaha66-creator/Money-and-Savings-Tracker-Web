import {
  ArrowRight,
  Award,
  Compass,
  History,
  Plus,
  Target,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import {type SavingsGoal} from '../types/moneywise';
import {type DashboardMetrics, formatDisplayDate, formatINR} from '../utils/finance';
import {type MobileSection} from './MobileNavControls';

interface HeroOverviewProps {
  metrics: DashboardMetrics;
  goal: SavingsGoal;
  totalEntries: number;
  onAddEntry: () => void;
  onEditGoal: () => void;
  onShowAllHistory: () => void;
  onMobileJump: (section: MobileSection) => void;
}

export function HeroOverview({
  metrics,
  goal,
  totalEntries,
  onAddEntry,
  onEditGoal,
  onShowAllHistory,
  onMobileJump,
}: HeroOverviewProps) {
  const primaryAlert = metrics.smartAlerts[0];

  return (
    <section id="overview" className="pt-2 md:pt-6 pb-4 md:pb-8">
      <div className="w-full max-w-[1360px] mx-auto px-2.5 sm:px-6 lg:px-8">
        <div className="theme-hero-backdrop rounded-2xl md:rounded-3xl border border-[#E6E9F5] dark:border-[#242F47] p-3.5 sm:p-6 md:p-7 lg:p-11">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-6 lg:gap-10 items-stretch">
            {/* Left column: Headline, explanation & primary actions */}
            <div className="md:col-span-6 lg:col-span-7 flex flex-col justify-between gap-4 md:gap-5 lg:gap-6">
              <div>
                <p className="text-xs sm:text-sm font-medium text-[#5B43D6] dark:text-[#A78BFA] mb-1.5 md:mb-2 lg:mb-3">
                  Student Pocket Money &amp; Savings Workspace
                </p>

                <h1 className="font-display font-bold text-[#111827] dark:text-[#F8FAFC] text-2xl sm:text-3xl md:text-[32px] lg:text-[46px] leading-[1.14] tracking-tight text-balance">
                  Take Control of Your Pocket Money
                </h1>
                <p className="hidden sm:block mt-3 lg:mt-4 text-sm md:text-[15px] lg:text-[17px] text-[#475569] dark:text-[#CBD5E1] leading-relaxed max-w-xl">
                  Record pocket money received and everyday expenses, understand your spending
                  categories, and reach your dated savings goal with clarity.
                </p>

                <div className="mt-4 md:mt-5 lg:mt-7 grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5 md:gap-3">
                  <button
                    type="button"
                    onClick={onAddEntry}
                    className="inline-flex items-center justify-center gap-2 px-4 md:px-5 py-2.5 md:py-3 min-h-[44px] rounded-full bg-[#6D4AFF] text-white text-xs sm:text-sm font-semibold hover:bg-[#5B38EE] transition-colors shadow-sm cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6D4AFF]"
                  >
                    <Plus className="w-4 h-4" aria-hidden="true" />
                    <span>Add Entry</span>
                  </button>

                  <button
                    type="button"
                    onClick={onEditGoal}
                    className="inline-flex items-center justify-center gap-2 px-4 md:px-5 py-2.5 md:py-3 min-h-[44px] rounded-full bg-white dark:bg-[#182135] text-[#111827] dark:text-[#F1F5F9] border border-[#D8DCEB] dark:border-[#2D3B59] text-xs sm:text-sm font-semibold hover:border-[#6D4AFF] hover:text-[#6D4AFF] dark:hover:border-[#A78BFA] dark:hover:text-[#A78BFA] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6D4AFF]"
                  >
                    <Target className="w-4 h-4" aria-hidden="true" />
                    <span>Set Savings Goal</span>
                  </button>

                  <button
                    type="button"
                    onClick={onShowAllHistory}
                    className="col-span-2 sm:col-span-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 md:py-3 min-h-[44px] rounded-full bg-white/80 dark:bg-[#182135]/80 sm:bg-transparent sm:dark:bg-transparent border border-[#E2E5F3] dark:border-[#2D3B59] sm:border-0 text-xs sm:text-sm font-medium text-[#475569] dark:text-[#CBD5E1] hover:text-[#111827] dark:hover:text-white hover:bg-white/70 dark:hover:bg-[#182135] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6D4AFF]"
                  >
                    <History className="w-4 h-4" aria-hidden="true" />
                    <span>Show All Saved Records ({totalEntries})</span>
                  </button>
                </div>

                {/* Mobile quick-jump buttons to open other sections in 1 tap without scrolling */}
                <div className="mt-3 md:hidden grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => onMobileJump('charts')}
                    className="inline-flex items-center justify-center gap-1.5 px-2 py-2.5 min-h-[44px] rounded-xl bg-white dark:bg-[#182135] border border-[#E2E5F3] dark:border-[#2D3B59] text-xs font-semibold text-[#111827] dark:text-[#F1F5F9] cursor-pointer"
                  >
                    <TrendingUp className="w-3.5 h-3.5 text-[#6D4AFF] dark:text-[#A78BFA]" aria-hidden="true" />
                    <span>Charts</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onMobileJump('milestones')}
                    className="inline-flex items-center justify-center gap-1.5 px-2 py-2.5 min-h-[44px] rounded-xl bg-white dark:bg-[#182135] border border-[#E2E5F3] dark:border-[#2D3B59] text-xs font-semibold text-[#111827] dark:text-[#F1F5F9] cursor-pointer"
                  >
                    <Award className="w-3.5 h-3.5 text-[#6D4AFF] dark:text-[#A78BFA]" aria-hidden="true" />
                    <span>Milestones</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onMobileJump('coach')}
                    className="inline-flex items-center justify-center gap-1.5 px-2 py-2.5 min-h-[44px] rounded-xl bg-white dark:bg-[#182135] border border-[#E2E5F3] dark:border-[#2D3B59] text-xs font-semibold text-[#111827] dark:text-[#F1F5F9] cursor-pointer"
                  >
                    <Compass className="w-3.5 h-3.5 text-[#6D4AFF] dark:text-[#A78BFA]" aria-hidden="true" />
                    <span>AI Coach</span>
                  </button>
                </div>
              </div>

              <div className="hidden sm:flex pt-4 border-t border-[#E2E5F3] dark:border-[#242F47] flex-wrap items-center gap-x-6 gap-y-2 text-xs sm:text-sm text-[#475569] dark:text-[#CBD5E1]">
                <span>Saved in browser automatically</span>
                <span aria-hidden="true" className="text-[#CBD5E1] dark:text-[#475569]">
                  ·
                </span>
                <span>No sign-up required</span>
                <span aria-hidden="true" className="text-[#CBD5E1] dark:text-[#475569]">
                  ·
                </span>
                <span>
                  This week (last 7 days):{' '}
                  <strong className="font-mono-num text-[#111827] dark:text-[#F8FAFC]">
                    {formatINR(metrics.thisWeekSpent)}
                  </strong>{' '}
                  spent
                </span>
              </div>
            </div>

            {/* Right column: Live Student Wallet Snapshot */}
            <div className="md:col-span-6 lg:col-span-5 flex flex-col">
              <div className="h-full rounded-2xl bg-white dark:bg-[#131A2A] border border-[#E4E7F2] dark:border-[#242F47] shadow-[0_14px_34px_-12px_rgba(109,74,255,0.14)] dark:shadow-none p-4 sm:p-6 flex flex-col justify-between gap-4 md:gap-5">
                <div className="rounded-xl bg-gradient-to-br from-[#6D4AFF] to-[#5131DB] text-white p-4 sm:p-5">
                  <div className="flex items-center justify-between gap-2 text-xs text-white/80">
                    <span>Current Balance</span>
                    <span className="truncate">
                      {goal.name} · {formatDisplayDate(goal.targetDate)}
                    </span>
                  </div>
                  <div className="mt-1.5 font-mono-num text-3xl sm:text-4xl font-semibold tracking-tight">
                    {formatINR(metrics.currentBalance)}
                  </div>

                  <div className="mt-3.5 pt-3 border-t border-white/15 grid grid-cols-2 gap-4">
                    <div>
                      <div className="flex items-center gap-1.5 text-xs text-white/80">
                        <TrendingUp className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Money Received</span>
                      </div>
                      <div className="mt-0.5 font-mono-num text-base font-semibold">
                        {formatINR(metrics.totalReceived)}
                      </div>
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5 text-xs text-white/80">
                        <TrendingDown className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Money Spent</span>
                      </div>
                      <div className="mt-0.5 font-mono-num text-base font-semibold">
                        {formatINR(metrics.totalSpent)}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Live goal progress */}
                <div>
                  <div className="flex items-center justify-between text-xs sm:text-sm mb-1.5">
                    <span className="font-medium text-[#111827] dark:text-[#F8FAFC]">
                      Savings Progress ({goal.name})
                    </span>
                    <span className="font-mono-num font-semibold text-[#6D4AFF] dark:text-[#A78BFA]">
                      {metrics.goalProgressPercent}%
                    </span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-[#EEF0F8] dark:bg-[#242F47] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#6D4AFF] transition-all duration-300"
                      style={{width: `${metrics.goalProgressPercent}%`}}
                    />
                  </div>
                  <div className="mt-1.5 flex items-center justify-between text-xs text-[#64748B] dark:text-[#94A3B8] font-mono-num">
                    <span>{formatINR(Math.max(0, metrics.currentBalance))} saved</span>
                    <span>Target {formatINR(goal.targetAmount)}</span>
                  </div>
                </div>

                {/* Top live alert preview */}
                {primaryAlert && (
                  <button
                    type="button"
                    onClick={() => {
                      if (window.innerWidth < 768) {
                        onMobileJump('goal');
                      } else {
                        document.getElementById('goal-alerts')?.scrollIntoView({behavior: 'smooth'});
                      }
                    }}
                    className="w-full text-left group flex items-center justify-between gap-3 rounded-xl bg-[#F6F7FC] dark:bg-[#182135] hover:bg-[#EFF1FB] dark:hover:bg-[#1F2B44] border border-[#E7EAF6] dark:border-[#26324B] px-4 py-3 transition-colors cursor-pointer"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#5B43D6] dark:text-[#A78BFA]">
                        {primaryAlert.title}
                      </p>
                      <p className="text-xs sm:text-sm text-[#1E293B] dark:text-[#E2E8F0] mt-0.5 leading-snug">
                        {primaryAlert.message}
                      </p>
                    </div>
                    <ArrowRight
                      className="w-4 h-4 text-[#6D4AFF] dark:text-[#A78BFA] shrink-0 group-hover:translate-x-0.5 transition-transform"
                      aria-hidden="true"
                    />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
