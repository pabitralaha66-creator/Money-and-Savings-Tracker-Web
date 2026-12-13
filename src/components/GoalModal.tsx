import {X} from 'lucide-react';
import {useEffect, useState} from 'react';
import {type SavingsGoal} from '../types/moneywise';
import {type GoalFormErrors, validateGoalInput} from '../utils/finance';

interface GoalModalProps {
  isOpen: boolean;
  goal: SavingsGoal;
  onClose: () => void;
  onSave: (goal: SavingsGoal) => void;
}

export function GoalModal({isOpen, goal, onClose, onSave}: GoalModalProps) {
  const [name, setName] = useState(goal.name);
  const [targetAmountRaw, setTargetAmountRaw] = useState(String(goal.targetAmount));
  const [targetDate, setTargetDate] = useState(goal.targetDate);
  const [errors, setErrors] = useState<GoalFormErrors>({});

  useEffect(() => {
    if (!isOpen) return;
    setName(goal.name);
    setTargetAmountRaw(String(goal.targetAmount));
    setTargetDate(goal.targetDate);
    setErrors({});
  }, [isOpen, goal]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const result = validateGoalInput({
      name,
      targetAmountRaw,
      targetDate,
    });

    if (result.valid === false) {
      setErrors(result.errors);
      return;
    }

    onSave(result.goal);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-[#0F172A]/45 dark:bg-black/70 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="goal-modal-title"
    >
      <div className="w-full max-w-md rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#131A2A] border border-[#E5E7EB] dark:border-[#242F47] shadow-xl p-5 sm:p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#F1F5F9] dark:border-[#242F47]">
          <h2
            id="goal-modal-title"
            className="font-display font-bold text-lg text-[#111827] dark:text-[#F8FAFC]"
          >
            Set Savings Goal
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="w-9 h-9 rounded-full flex items-center justify-center text-[#64748B] dark:text-[#94A3B8] hover:text-[#111827] dark:hover:text-white hover:bg-[#F1F5F9] dark:hover:bg-[#1E293B] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="goal-name"
              className="block text-xs font-medium text-[#475569] dark:text-[#CBD5E1] mb-1.5"
            >
              What are you saving for?
            </label>
            <input
              id="goal-name"
              type="text"
              maxLength={60}
              placeholder="e.g. Headphones, Cricket Bat, Course Book"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setErrors((prev) => ({...prev, name: undefined}));
              }}
              className={`w-full px-3.5 py-2.5 min-h-[44px] rounded-xl bg-white dark:bg-[#0F1624] border text-sm text-[#111827] dark:text-[#F8FAFC] dark:placeholder:text-[#64748B] focus:outline-none ${
                errors.name
                  ? 'border-[#DC2626] focus:border-[#DC2626]'
                  : 'border-[#D8DCEB] dark:border-[#2D3B59] focus:border-[#6D4AFF]'
              }`}
            />
            {errors.name && (
              <p className="mt-1 text-xs text-[#DC2626] dark:text-[#F87171]" role="alert">
                {errors.name}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="goal-amount"
                className="block text-xs font-medium text-[#475569] dark:text-[#CBD5E1] mb-1.5"
              >
                Target Amount (₹)
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-[#64748B] dark:text-[#94A3B8]">
                  ₹
                </span>
                <input
                  id="goal-amount"
                  type="number"
                  min="1"
                  step="any"
                  value={targetAmountRaw}
                  onChange={(e) => {
                    setTargetAmountRaw(e.target.value);
                    setErrors((prev) => ({...prev, targetAmount: undefined}));
                  }}
                  className={`w-full pl-8 pr-3.5 py-2.5 min-h-[44px] rounded-xl bg-white dark:bg-[#0F1624] border text-sm font-mono-num text-[#111827] dark:text-[#F8FAFC] focus:outline-none ${
                    errors.targetAmount
                      ? 'border-[#DC2626] focus:border-[#DC2626]'
                      : 'border-[#D8DCEB] dark:border-[#2D3B59] focus:border-[#6D4AFF]'
                  }`}
                />
              </div>
              {errors.targetAmount && (
                <p className="mt-1 text-xs text-[#DC2626] dark:text-[#F87171]" role="alert">
                  {errors.targetAmount}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="goal-date"
                className="block text-xs font-medium text-[#475569] dark:text-[#CBD5E1] mb-1.5"
              >
                Target Date
              </label>
              <input
                id="goal-date"
                type="date"
                min="2000-01-01"
                max="2100-12-31"
                value={targetDate}
                onChange={(e) => {
                  setTargetDate(e.target.value);
                  setErrors((prev) => ({...prev, targetDate: undefined}));
                }}
                className={`w-full px-3.5 py-2.5 min-h-[44px] rounded-xl bg-white dark:bg-[#0F1624] border text-sm text-[#111827] dark:text-[#F8FAFC] focus:outline-none ${
                  errors.targetDate
                    ? 'border-[#DC2626] focus:border-[#DC2626]'
                    : 'border-[#D8DCEB] dark:border-[#2D3B59] focus:border-[#6D4AFF]'
                }`}
              />
              {errors.targetDate && (
                <p className="mt-1 text-xs text-[#DC2626] dark:text-[#F87171]" role="alert">
                  {errors.targetDate}
                </p>
              )}
            </div>
          </div>

          <div className="pt-2 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 min-h-[44px] rounded-full border border-[#D8DCEB] dark:border-[#2D3B59] text-sm font-medium text-[#475569] dark:text-[#CBD5E1] hover:text-[#111827] dark:hover:text-white cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 min-h-[44px] rounded-full bg-[#6D4AFF] text-white text-sm font-semibold hover:bg-[#5B38EE] transition-colors cursor-pointer"
            >
              Save Goal
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
