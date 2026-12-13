import {AlertTriangle, CheckCircle2, Info, Pencil, Target} from 'lucide-react';
import {type SavingsGoal} from '../types/moneywise';
import {type DashboardMetrics, formatDisplayDate, formatINR} from '../utils/finance';

interface GoalAndAlertsProps {
  goal: SavingsGoal;
  metrics: DashboardMetrics;
  onEditGoal: () => void;
}

export function GoalAndAlerts({goal, metrics, onEditGoal}: GoalAndAlertsProps) {
  return (
    <section id="goal-alerts" className="pb-8 md:pb-10">
      <div className="w-full max-w-[1360px] mx-auto px-2.5 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 lg:gap-6 items-stretch">
          {/* Savings Goal Card */}
          <div className="md:col-span-5 rounded-2xl bg-[#F8F9FE] dark:bg-[#131A2A] border border-[#E5E8F5] dark:border-[#242F47] p-4 lg:p-6 flex flex-col justify-between gap-5 lg:gap-6">
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#6D4AFF] text-white flex items-center justify-center shrink-0">
                    <Target className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-[#5B43D6] dark:text-[#A78BFA]">
                      Savings Goal
                    </p>
                    <h2 className="font-display font-bold text-xl text-[#111827] dark:text-[#F8FAFC]">
                      {goal.name}
                    </h2>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onEditGoal}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-full bg-white dark:bg-[#182135] border border-[#D8DCEB] dark:border-[#2D3B59] text-xs font-semibold text-[#111827] dark:text-[#F1F5F9] hover:border-[#6D4AFF] hover:text-[#6D4AFF] dark:hover:border-[#A78BFA] dark:hover:text-[#A78BFA] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Set Savings Goal</span>
                </button>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-4">
                <div className="rounded-xl bg-white dark:bg-[#182135] border border-[#EAECEF] dark:border-[#26324B] p-4">
                  <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">Target Amount</p>
                  <p className="mt-1 font-mono-num text-xl font-bold text-[#111827] dark:text-[#F8FAFC]">
                    {formatINR(goal.targetAmount)}
                  </p>
                </div>
                <div className="rounded-xl bg-white dark:bg-[#182135] border border-[#EAECEF] dark:border-[#26324B] p-4">
                  <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">Target Date</p>
                  <p className="mt-1 text-base font-semibold text-[#111827] dark:text-[#F8FAFC]">
                    {formatDisplayDate(goal.targetDate)}
                  </p>
                  <p className="text-xs text-[#64748B] dark:text-[#94A3B8] mt-0.5 font-mono-num">
                    {metrics.daysRemaining > 0
                      ? `${metrics.daysRemaining} days left`
                      : metrics.daysRemaining === 0
                        ? 'Due today'
                        : `${Math.abs(metrics.daysRemaining)} days overdue`}
                  </p>
                </div>
              </div>

              <div className="mt-5">
                <div className="flex items-center justify-between text-sm mb-2">
                  <span className="font-medium text-[#111827] dark:text-[#F8FAFC]">
                    Goal Progress
                  </span>
                  <span className="font-mono-num font-bold text-[#6D4AFF] dark:text-[#A78BFA]">
                    {metrics.goalProgressPercent}%
                  </span>
                </div>
                <div className="w-full h-3 rounded-full bg-white dark:bg-[#242F47] border border-[#E2E5F3] dark:border-[#2D3B59] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#6D4AFF] transition-all duration-300"
                    style={{width: `${metrics.goalProgressPercent}%`}}
                  />
                </div>
                <div className="mt-2.5 flex items-center justify-between text-xs text-[#475569] dark:text-[#CBD5E1] font-mono-num">
                  <span>Saved: {formatINR(Math.max(0, metrics.currentBalance))}</span>
                  <span>Still needed: {formatINR(metrics.amountStillNeeded)}</span>
                </div>
              </div>
            </div>

            {metrics.dailySaveNeeded !== null && (
              <div className="rounded-xl bg-white dark:bg-[#182135] border border-[#E2E5F3] dark:border-[#26324B] px-4 py-3 flex items-center justify-between gap-3">
                <span className="text-xs sm:text-sm text-[#475569] dark:text-[#CBD5E1]">
                  Recommended daily pace
                </span>
                <span className="font-mono-num text-sm font-bold text-[#6D4AFF] dark:text-[#A78BFA]">
                  {formatINR(metrics.dailySaveNeeded)} / day
                </span>
              </div>
            )}
          </div>

          {/* Smart Alerts Panel */}
          <div className="md:col-span-7 rounded-2xl bg-white dark:bg-[#131A2A] border border-[#EAECEF] dark:border-[#242F47] p-4 lg:p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-3 mb-5">
                <div>
                  <p className="text-xs font-medium text-[#6D4AFF] dark:text-[#A78BFA]">
                    Live Insights
                  </p>
                  <h2 className="font-display font-bold text-xl text-[#111827] dark:text-[#F8FAFC]">
                    Smart Alerts
                  </h2>
                </div>
                <span className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                  Updates immediately with every entry
                </span>
              </div>

              <div className="space-y-3">
                {metrics.smartAlerts.map((alert) => {
                  const Icon =
                    alert.severity === 'success'
                      ? CheckCircle2
                      : alert.severity === 'warning'
                        ? AlertTriangle
                        : Info;

                  const palette =
                    alert.severity === 'success'
                      ? 'bg-[#F0FDF4] dark:bg-[#0D2818] border-[#BBF7D0] dark:border-[#14532D] text-[#15803D] dark:text-[#4ADE80]'
                      : alert.severity === 'warning'
                        ? 'bg-[#FFFBEB] dark:bg-[#2A1D09] border-[#FDE68A] dark:border-[#78350F] text-[#B45309] dark:text-[#FBBF24]'
                        : 'bg-[#F6F7FE] dark:bg-[#191736] border-[#E4E7F7] dark:border-[#312E81] text-[#5B43D6] dark:text-[#A78BFA]';

                  const labelText =
                    alert.severity === 'success'
                      ? 'On Track'
                      : alert.severity === 'warning'
                        ? 'Attention'
                        : 'Insight';

                  return (
                    <div
                      key={alert.id}
                      className={`rounded-xl border p-4 flex items-start gap-3.5 ${palette}`}
                    >
                      <Icon className="w-5 h-5 mt-0.5 shrink-0" aria-hidden="true" />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                          <span>{alert.title}</span>
                          <span aria-hidden="true">·</span>
                          <span>{labelText}</span>
                        </div>
                        <p className="mt-1 text-sm text-[#111827] dark:text-[#F1F5F9] leading-relaxed">
                          {alert.message}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-[#F1F5F9] dark:border-[#242F47] flex flex-wrap items-center justify-between gap-2 text-xs text-[#64748B] dark:text-[#94A3B8]">
              <span>
                Calculations reflect {metrics.categoryBreakdown.length} active spending{' '}
                {metrics.categoryBreakdown.length === 1 ? 'category' : 'categories'}.
              </span>
              <span>
                No-spend streak:{' '}
                <strong className="text-[#111827] dark:text-[#F8FAFC]">
                  {metrics.noSpendStreak}d
                </strong>
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
