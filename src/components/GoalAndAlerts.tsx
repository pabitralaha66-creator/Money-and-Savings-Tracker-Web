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
          <div className="md:col-span-5 rounded-2xl bg-[#F8F9FE] border border-[#E5E8F5] p-4 lg:p-6 flex flex-col justify-between gap-5 lg:gap-6">
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#6D4AFF] text-white flex items-center justify-center shrink-0">
                    <Target className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-[#5B43D6]">Savings Goal</p>
                    <h2 className="font-display font-bold text-xl text-[#111827]">{goal.name}</h2>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onEditGoal}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-full bg-white border border-[#D8DCEB] text-xs font-semibold text-[#111827] hover:border-[#6D4AFF] hover:text-[#6D4AFF] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Set Savings Goal</span>
                </button>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-4">
                <div className="rounded-xl bg-white border border-[#EAECEF] p-4">
                  <p className="text-xs text-[#64748B]">Target Amount</p>
                  <p className="mt-1 font-mono-num text-xl font-bold text-[#111827]">
                    {formatINR(goal.targetAmount)}
                  </p>
                </div>
                <div className="rounded-xl bg-white border border-[#EAECEF] p-4">
                  <p className="text-xs text-[#64748B]">Target Date</p>
                  <p className="mt-1 text-base font-semibold text-[#111827]">
                    {formatDisplayDate(goal.targetDate)}
                  </p>
                  <p className="text-xs text-[#64748B] mt-0.5 font-mono-num">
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
                  <span className="font-medium text-[#111827]">Goal Progress</span>
                  <span className="font-mono-num font-bold text-[#6D4AFF]">
                    {metrics.goalProgressPercent}%
                  </span>
                </div>
                <div className="w-full h-3 rounded-full bg-white border border-[#E2E5F3] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#6D4AFF] transition-all duration-300"
                    style={{width: `${metrics.goalProgressPercent}%`}}
                  />
                </div>
                <div className="mt-2.5 flex items-center justify-between text-xs text-[#475569] font-mono-num">
                  <span>Saved: {formatINR(Math.max(0, metrics.currentBalance))}</span>
                  <span>Still needed: {formatINR(metrics.amountStillNeeded)}</span>
                </div>
              </div>
            </div>

            {metrics.dailySaveNeeded !== null && (
              <div className="rounded-xl bg-white border border-[#E2E5F3] px-4 py-3 flex items-center justify-between gap-3">
                <span className="text-xs sm:text-sm text-[#475569]">Recommended daily pace</span>
                <span className="font-mono-num text-sm font-bold text-[#6D4AFF]">
                  {formatINR(metrics.dailySaveNeeded)} / day
                </span>
              </div>
            )}
          </div>

          {/* Smart Alerts Panel */}
          <div className="md:col-span-7 rounded-2xl bg-white border border-[#EAECEF] p-4 lg:p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-3 mb-5">
                <div>
                  <p className="text-xs font-medium text-[#6D4AFF]">Live Insights</p>
                  <h2 className="font-display font-bold text-xl text-[#111827]">Smart Alerts</h2>
                </div>
                <span className="text-xs text-[#64748B]">Updates immediately with every entry</span>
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
                      ? 'bg-[#F0FDF4] border-[#BBF7D0] text-[#15803D]'
                      : alert.severity === 'warning'
                        ? 'bg-[#FFFBEB] border-[#FDE68A] text-[#B45309]'
                        : 'bg-[#F6F7FE] border-[#E4E7F7] text-[#5B43D6]';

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
                        <p className="mt-1 text-sm text-[#111827] leading-relaxed">
                          {alert.message}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-[#F1F5F9] flex flex-wrap items-center justify-between gap-2 text-xs text-[#64748B]">
              <span>
                Calculations reflect {metrics.categoryBreakdown.length} active spending{' '}
                {metrics.categoryBreakdown.length === 1 ? 'category' : 'categories'}.
              </span>
              <span>
                No-spend streak: <strong className="text-[#111827]">{metrics.noSpendStreak}d</strong>
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
