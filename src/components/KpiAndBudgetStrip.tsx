import {Check, Flame, Pencil, Wallet, X} from 'lucide-react';
import {useState} from 'react';
import {type DashboardMetrics, formatINR} from '../utils/finance';

interface KpiAndBudgetStripProps {
  metrics: DashboardMetrics;
  monthlyBudget: number;
  onUpdateBudget: (newBudget: number) => void;
}

export function KpiAndBudgetStrip({
  metrics,
  monthlyBudget,
  onUpdateBudget,
}: KpiAndBudgetStripProps) {
  const [editingBudget, setEditingBudget] = useState(false);
  const [budgetInput, setBudgetInput] = useState(String(monthlyBudget));
  const [budgetError, setBudgetError] = useState('');

  const handleSaveBudget = (e: React.FormEvent) => {
    e.preventDefault();
    const val = Number(budgetInput.trim());
    if (!Number.isFinite(val) || val <= 0 || val > 10000000) {
      setBudgetError('Enter a valid monthly budget greater than ₹0.');
      return;
    }
    onUpdateBudget(Math.round(val * 100) / 100);
    setBudgetError('');
    setEditingBudget(false);
  };

  const budgetBarWidth = Math.min(100, Math.max(0, metrics.monthlyBudgetUsedPercent));
  const isOverBudget = metrics.monthlySpent > monthlyBudget;
  const isNearBudget = !isOverBudget && metrics.monthlyBudgetUsedPercent >= 80;

  return (
    <section className="pb-6 md:pb-8">
      <div className="w-full max-w-[1360px] mx-auto px-2.5 sm:px-6 lg:px-8 space-y-4 sm:space-y-5">
        {/* 4-Column KPI Summary Strip (2x2 on mobile, 4-col on tablet & desktop) */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 sm:gap-3.5 lg:gap-5">
          <div className="rounded-2xl bg-[#F8F9FC] border border-[#EAECEF] p-3.5 sm:p-5">
            <p className="text-xs font-medium text-[#64748B]">Money Received</p>
            <p className="mt-1.5 sm:mt-2 font-mono-num text-xl sm:text-2xl font-semibold text-[#111827]">
              {formatINR(metrics.totalReceived)}
            </p>
            <p className="mt-1 text-[11px] sm:text-xs text-[#16A34A] font-medium">
              Week: <span className="font-mono-num">+{formatINR(metrics.thisWeekReceived)}</span>
            </p>
          </div>

          <div className="rounded-2xl bg-[#F8F9FC] border border-[#EAECEF] p-3.5 sm:p-5">
            <p className="text-xs font-medium text-[#64748B]">Money Spent</p>
            <p className="mt-1.5 sm:mt-2 font-mono-num text-xl sm:text-2xl font-semibold text-[#111827]">
              {formatINR(metrics.totalSpent)}
            </p>
            <p className="mt-1 text-[11px] sm:text-xs text-[#475569]">
              Week: <span className="font-mono-num">{formatINR(metrics.thisWeekSpent)}</span>
            </p>
          </div>

          <div className="rounded-2xl bg-[#F8F9FC] border border-[#EAECEF] p-3.5 sm:p-5">
            <p className="text-xs font-medium text-[#64748B]">Current Balance</p>
            <p
              className={`mt-1.5 sm:mt-2 font-mono-num text-xl sm:text-2xl font-semibold ${
                metrics.currentBalance < 0 ? 'text-[#DC2626]' : 'text-[#111827]'
              }`}
            >
              {formatINR(metrics.currentBalance)}
            </p>
            <p className="mt-1 text-[11px] sm:text-xs text-[#475569]">
              {metrics.amountStillNeeded === 0
                ? 'Target achieved'
                : `${formatINR(metrics.amountStillNeeded)} to goal`}
            </p>
          </div>

          <div className="rounded-2xl bg-[#F8F9FC] border border-[#EAECEF] p-3.5 sm:p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-[#64748B]">No-Spend Streak</p>
              <Flame className="w-4 h-4 text-[#6D4AFF]" aria-hidden="true" />
            </div>
            <p className="mt-1.5 sm:mt-2 font-mono-num text-xl sm:text-2xl font-semibold text-[#111827]">
              {metrics.noSpendStreak} {metrics.noSpendStreak === 1 ? 'day' : 'days'}
            </p>
            <p className="mt-1 text-[11px] sm:text-xs text-[#475569]">
              Best:{' '}
              <span className="font-mono-num font-medium">{metrics.longestNoSpendStreak} days</span>
            </p>
          </div>
        </div>

        {/* Monthly Spending Budget Tracker */}
        <div className="rounded-2xl bg-white border border-[#EAECEF] p-5 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#F1EEFF] text-[#6D4AFF] flex items-center justify-center shrink-0">
                <Wallet className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-display font-semibold text-base text-[#111827]">
                    Monthly Spending Budget
                  </h2>
                  <span className="text-xs text-[#64748B]">
                    ·{' '}
                    {isOverBudget
                      ? `Over budget by ${formatINR(metrics.monthlySpent - monthlyBudget)}`
                      : isNearBudget
                        ? 'Approaching monthly limit'
                        : `${formatINR(Math.max(0, monthlyBudget - metrics.monthlySpent))} remaining this month`}
                  </span>
                </div>
                <p className="text-sm text-[#475569] mt-0.5 font-mono-num">
                  {formatINR(metrics.monthlySpent)} spent of {formatINR(monthlyBudget)} budget (
                  {metrics.monthlyBudgetUsedPercent}%)
                </p>
              </div>
            </div>

            {!editingBudget ? (
              <button
                type="button"
                onClick={() => {
                  setBudgetInput(String(monthlyBudget));
                  setBudgetError('');
                  setEditingBudget(true);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-full border border-[#D8DCEB] text-xs sm:text-sm font-medium text-[#111827] hover:border-[#6D4AFF] hover:text-[#6D4AFF] transition-colors cursor-pointer whitespace-nowrap shrink-0 self-start sm:self-center"
              >
                <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Edit Monthly Budget</span>
              </button>
            ) : (
              <form
                onSubmit={handleSaveBudget}
                className="flex flex-wrap items-center gap-2 self-start sm:self-center"
              >
                <label htmlFor="monthly-budget-input" className="sr-only">
                  Monthly budget in rupees
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-[#64748B]">
                    ₹
                  </span>
                  <input
                    id="monthly-budget-input"
                    type="number"
                    min="1"
                    step="any"
                    value={budgetInput}
                    onChange={(e) => {
                      setBudgetInput(e.target.value);
                      setBudgetError('');
                    }}
                    className="w-36 pl-7 pr-3 py-2 text-sm font-mono-num rounded-xl border border-[#D8DCEB] focus:outline-none focus:border-[#6D4AFF]"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1 px-3.5 py-2 min-h-[40px] rounded-xl bg-[#6D4AFF] text-white text-xs font-semibold hover:bg-[#5B38EE] cursor-pointer whitespace-nowrap"
                >
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Save</span>
                </button>
                <button
                  type="button"
                  onClick={() => setEditingBudget(false)}
                  className="inline-flex items-center justify-center w-9 h-9 rounded-xl border border-[#E2E8F0] text-[#64748B] hover:text-[#111827] cursor-pointer"
                  aria-label="Cancel editing budget"
                >
                  <X className="w-4 h-4" />
                </button>
              </form>
            )}
          </div>

          {budgetError && (
            <p className="mt-2 text-xs text-[#DC2626]" role="alert">
              {budgetError}
            </p>
          )}

          <div className="mt-4 w-full h-2.5 rounded-full bg-[#F1F5F9] overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                isOverBudget
                  ? 'bg-[#DC2626]'
                  : isNearBudget
                    ? 'bg-[#D97706]'
                    : 'bg-[#6D4AFF]'
              }`}
              style={{width: `${budgetBarWidth}%`}}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
