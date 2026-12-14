import {AlertTriangle, Bell, CheckCircle2, Info, TrendingDown, TrendingUp, X} from 'lucide-react';
import {useEffect} from 'react';
import {type SavingsGoal, type TransactionType} from '../types/moneywise';
import {type DashboardMetrics, formatINR} from '../utils/finance';

export type AlertsPopupTrigger =
  | {kind: 'welcome'}
  | {
      kind: 'transaction';
      txType: TransactionType;
      amount: number;
      category: string;
      isEdit: boolean;
    }
  | {kind: 'manual'};

interface SmartAlertsModalProps {
  isOpen: boolean;
  trigger: AlertsPopupTrigger;
  metrics: DashboardMetrics;
  goal: SavingsGoal;
  onClose: () => void;
  onEditGoal: () => void;
}

export function SmartAlertsModal({
  isOpen,
  trigger,
  metrics,
  goal,
  onClose,
  onEditGoal,
}: SmartAlertsModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const isTransaction = trigger.kind === 'transaction';
  const isIncome = isTransaction && trigger.txType === 'in';

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-[#0F172A]/50 dark:bg-black/75 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="smart-alerts-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#131A2A] border border-[#E5E7EB] dark:border-[#242F47] shadow-2xl p-5 sm:p-6 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#F1F5F9] dark:border-[#242F47]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#6D4AFF] text-white flex items-center justify-center shrink-0">
              <Bell className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-semibold text-[#6D4AFF] dark:text-[#A78BFA]">
                {trigger.kind === 'welcome'
                  ? 'Welcome to Moneywise'
                  : isTransaction
                    ? 'Automatic Entry Alert'
                    : 'Current Wallet Status'}
              </p>
              <h2
                id="smart-alerts-modal-title"
                className="font-display font-bold text-lg sm:text-xl text-[#111827] dark:text-[#F8FAFC]"
              >
                Smart Alerts
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close smart alerts"
            className="w-9 h-9 rounded-full flex items-center justify-center text-[#64748B] dark:text-[#94A3B8] hover:text-[#111827] dark:hover:text-white hover:bg-[#F1F5F9] dark:hover:bg-[#1E293B] cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Transaction confirmation banner when Money In / Money Out is filled */}
        {isTransaction && (
          <div
            className={`mt-4 rounded-xl border px-4 py-3 flex items-center justify-between gap-3 ${
              isIncome
                ? 'bg-[#F0FDF4] dark:bg-[#0D2818] border-[#BBF7D0] dark:border-[#14532D]'
                : 'bg-[#F6F7FE] dark:bg-[#191736] border-[#DDD6FE] dark:border-[#312E81]'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              {isIncome ? (
                <TrendingUp
                  className="w-4 h-4 text-[#16A34A] dark:text-[#4ADE80] shrink-0"
                  aria-hidden="true"
                />
              ) : (
                <TrendingDown
                  className="w-4 h-4 text-[#6D4AFF] dark:text-[#A78BFA] shrink-0"
                  aria-hidden="true"
                />
              )}
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#111827] dark:text-[#F8FAFC] truncate">
                  {trigger.isEdit ? 'Updated' : 'Recorded'}{' '}
                  {isIncome ? 'Money In' : 'Money Out'} · {trigger.category}
                </p>
                <p className="text-xs text-[#475569] dark:text-[#CBD5E1]">
                  Smart alerts refreshed with your new balance.
                </p>
              </div>
            </div>
            <span
              className={`font-mono-num text-sm font-bold shrink-0 ${
                isIncome
                  ? 'text-[#15803D] dark:text-[#4ADE80]'
                  : 'text-[#111827] dark:text-[#F8FAFC]'
              }`}
            >
              {isIncome ? '+' : '-'}
              {formatINR(trigger.amount)}
            </span>
          </div>
        )}

        {/* Quick Live Snapshot inside Pop-Up */}
        <div className="mt-4 grid grid-cols-3 gap-2.5">
          <div className="rounded-xl bg-[#F8F9FC] dark:bg-[#0F1624] border border-[#EAECEF] dark:border-[#242F47] p-3">
            <p className="text-[11px] text-[#64748B] dark:text-[#94A3B8]">Balance</p>
            <p className="mt-0.5 font-mono-num text-sm sm:text-base font-bold text-[#111827] dark:text-[#F8FAFC] truncate">
              {formatINR(metrics.currentBalance)}
            </p>
          </div>
          <div className="rounded-xl bg-[#F8F9FC] dark:bg-[#0F1624] border border-[#EAECEF] dark:border-[#242F47] p-3">
            <p className="text-[11px] text-[#64748B] dark:text-[#94A3B8] truncate">
              {goal.name} Goal
            </p>
            <p className="mt-0.5 font-mono-num text-sm sm:text-base font-bold text-[#6D4AFF] dark:text-[#A78BFA]">
              {metrics.goalProgressPercent}%
            </p>
          </div>
          <div className="rounded-xl bg-[#F8F9FC] dark:bg-[#0F1624] border border-[#EAECEF] dark:border-[#242F47] p-3">
            <p className="text-[11px] text-[#64748B] dark:text-[#94A3B8]">No-Spend Streak</p>
            <p className="mt-0.5 font-mono-num text-sm sm:text-base font-bold text-[#111827] dark:text-[#F8FAFC]">
              {metrics.noSpendStreak}d
            </p>
          </div>
        </div>

        {/* Alert Cards */}
        <div className="mt-4 space-y-3">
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
                className={`rounded-xl border p-3.5 sm:p-4 flex items-start gap-3 ${palette}`}
              >
                <Icon className="w-5 h-5 mt-0.5 shrink-0" aria-hidden="true" />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                    <span>{alert.title}</span>
                    <span aria-hidden="true">·</span>
                    <span>{labelText}</span>
                  </div>
                  <p className="mt-1 text-xs sm:text-sm text-[#111827] dark:text-[#F1F5F9] leading-relaxed">
                    {alert.message}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer actions */}
        <div className="mt-5 pt-4 border-t border-[#F1F5F9] dark:border-[#242F47] flex flex-wrap items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={() => {
              onClose();
              onEditGoal();
            }}
            className="px-4 py-2.5 min-h-[42px] rounded-full border border-[#D8DCEB] dark:border-[#2D3B59] text-xs sm:text-sm font-medium text-[#475569] dark:text-[#CBD5E1] hover:text-[#111827] dark:hover:text-white cursor-pointer"
          >
            Update Goal
          </button>

          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2.5 min-h-[42px] rounded-full bg-[#6D4AFF] text-white text-xs sm:text-sm font-semibold hover:bg-[#5B38EE] transition-colors cursor-pointer"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
}
