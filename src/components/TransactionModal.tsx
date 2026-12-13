import {X} from 'lucide-react';
import {useEffect, useState} from 'react';
import {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  type Transaction,
  type TransactionType,
} from '../types/moneywise';
import {
  getTodayISO,
  type TransactionFormErrors,
  validateTransactionInput,
} from '../utils/finance';

interface TransactionModalProps {
  isOpen: boolean;
  editingTransaction: Transaction | null;
  onClose: () => void;
  onSave: (data: {
    id?: string;
    date: string;
    type: TransactionType;
    category: string;
    amount: number;
    note: string;
  }) => void;
}

export function TransactionModal({
  isOpen,
  editingTransaction,
  onClose,
  onSave,
}: TransactionModalProps) {
  const today = getTodayISO();
  const [type, setType] = useState<TransactionType>('out');
  const [date, setDate] = useState(today);
  const [category, setCategory] = useState<string>(EXPENSE_CATEGORIES[0]);
  const [amountRaw, setAmountRaw] = useState('');
  const [note, setNote] = useState('');
  const [errors, setErrors] = useState<TransactionFormErrors>({});

  useEffect(() => {
    if (!isOpen) return;
    if (editingTransaction) {
      setType(editingTransaction.type);
      setDate(editingTransaction.date);
      setCategory(editingTransaction.category);
      setAmountRaw(String(editingTransaction.amount));
      setNote(editingTransaction.note);
    } else {
      setType('out');
      setDate(getTodayISO());
      setCategory(EXPENSE_CATEGORIES[0]);
      setAmountRaw('');
      setNote('');
    }
    setErrors({});
  }, [isOpen, editingTransaction]);

  if (!isOpen) return null;

  const categories = type === 'in' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  const handleTypeChange = (nextType: TransactionType) => {
    setType(nextType);
    const nextList: readonly string[] =
      nextType === 'in' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
    if (!nextList.includes(category)) {
      setCategory(nextList[0]);
    }
    setErrors((prev) => ({...prev, category: undefined}));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateTransactionInput({
      date,
      type,
      category,
      amountRaw,
    });

    if (validation.valid === false) {
      setErrors(validation.errors);
      return;
    }

    onSave({
      id: editingTransaction?.id,
      date: date.trim(),
      type,
      category: category.trim(),
      amount: validation.amount,
      note: note.trim(),
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-[#0F172A]/45 dark:bg-black/70 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tx-modal-title"
    >
      <div className="w-full max-w-md rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#131A2A] border border-[#E5E7EB] dark:border-[#242F47] shadow-xl p-5 sm:p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#F1F5F9] dark:border-[#242F47]">
          <h2
            id="tx-modal-title"
            className="font-display font-bold text-lg text-[#111827] dark:text-[#F8FAFC]"
          >
            {editingTransaction ? 'Edit Transaction' : 'Add New Entry'}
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
          {/* Money In / Out Segmented Control */}
          <div>
            <span className="block text-xs font-medium text-[#475569] dark:text-[#CBD5E1] mb-1.5">
              Money In / Out
            </span>
            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#F4F5FB] dark:bg-[#0F1624] border border-[#E6E9F5] dark:border-[#242F47]">
              <button
                type="button"
                onClick={() => handleTypeChange('out')}
                className={`py-2.5 min-h-[42px] rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                  type === 'out'
                    ? 'bg-white dark:bg-[#1E293B] text-[#111827] dark:text-white shadow-xs border border-[#E2E8F0] dark:border-[#334155]'
                    : 'text-[#64748B] dark:text-[#94A3B8] hover:text-[#111827] dark:hover:text-white'
                }`}
              >
                Money Out (Spent)
              </button>
              <button
                type="button"
                onClick={() => handleTypeChange('in')}
                className={`py-2.5 min-h-[42px] rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                  type === 'in'
                    ? 'bg-white dark:bg-[#1E293B] text-[#111827] dark:text-white shadow-xs border border-[#E2E8F0] dark:border-[#334155]'
                    : 'text-[#64748B] dark:text-[#94A3B8] hover:text-[#111827] dark:hover:text-white'
                }`}
              >
                Money In (Received)
              </button>
            </div>
          </div>

          {/* Date & Amount */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="tx-date"
                className="block text-xs font-medium text-[#475569] dark:text-[#CBD5E1] mb-1.5"
              >
                Date
              </label>
              <input
                id="tx-date"
                type="date"
                min="2000-01-01"
                max={today}
                value={date}
                onChange={(e) => {
                  setDate(e.target.value);
                  setErrors((prev) => ({...prev, date: undefined}));
                }}
                className={`w-full px-3.5 py-2.5 min-h-[44px] rounded-xl bg-white dark:bg-[#0F1624] border text-sm text-[#111827] dark:text-[#F8FAFC] focus:outline-none ${
                  errors.date
                    ? 'border-[#DC2626] focus:border-[#DC2626]'
                    : 'border-[#D8DCEB] dark:border-[#2D3B59] focus:border-[#6D4AFF]'
                }`}
              />
              {errors.date && (
                <p className="mt-1 text-xs text-[#DC2626] dark:text-[#F87171]" role="alert">
                  {errors.date}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="tx-amount"
                className="block text-xs font-medium text-[#475569] dark:text-[#CBD5E1] mb-1.5"
              >
                Amount (₹)
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-[#64748B] dark:text-[#94A3B8]">
                  ₹
                </span>
                <input
                  id="tx-amount"
                  type="number"
                  min="1"
                  step="any"
                  placeholder="e.g. 150"
                  value={amountRaw}
                  onChange={(e) => {
                    setAmountRaw(e.target.value);
                    setErrors((prev) => ({...prev, amount: undefined}));
                  }}
                  className={`w-full pl-8 pr-3.5 py-2.5 min-h-[44px] rounded-xl bg-white dark:bg-[#0F1624] border text-sm font-mono-num text-[#111827] dark:text-[#F8FAFC] dark:placeholder:text-[#64748B] focus:outline-none ${
                    errors.amount
                      ? 'border-[#DC2626] focus:border-[#DC2626]'
                      : 'border-[#D8DCEB] dark:border-[#2D3B59] focus:border-[#6D4AFF]'
                  }`}
                />
              </div>
              {errors.amount && (
                <p className="mt-1 text-xs text-[#DC2626] dark:text-[#F87171]" role="alert">
                  {errors.amount}
                </p>
              )}
            </div>
          </div>

          {/* Category */}
          <div>
            <label
              htmlFor="tx-category"
              className="block text-xs font-medium text-[#475569] dark:text-[#CBD5E1] mb-1.5"
            >
              Category
            </label>
            <select
              id="tx-category"
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setErrors((prev) => ({...prev, category: undefined}));
              }}
              className={`w-full px-3.5 py-2.5 min-h-[44px] rounded-xl border text-sm text-[#111827] dark:text-[#F8FAFC] bg-white dark:bg-[#0F1624] focus:outline-none ${
                errors.category
                  ? 'border-[#DC2626] focus:border-[#DC2626]'
                  : 'border-[#D8DCEB] dark:border-[#2D3B59] focus:border-[#6D4AFF]'
              }`}
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            {errors.category && (
              <p className="mt-1 text-xs text-[#DC2626] dark:text-[#F87171]" role="alert">
                {errors.category}
              </p>
            )}
          </div>

          {/* Optional Note */}
          <div>
            <label
              htmlFor="tx-note"
              className="block text-xs font-medium text-[#475569] dark:text-[#CBD5E1] mb-1.5"
            >
              Note (optional)
            </label>
            <input
              id="tx-note"
              type="text"
              maxLength={100}
              placeholder={
                type === 'in' ? 'e.g. Monthly pocket money' : 'e.g. Canteen snacks & tea'
              }
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl bg-white dark:bg-[#0F1624] border border-[#D8DCEB] dark:border-[#2D3B59] text-sm text-[#111827] dark:text-[#F8FAFC] dark:placeholder:text-[#64748B] focus:outline-none focus:border-[#6D4AFF]"
            />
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
              {editingTransaction ? 'Save Changes' : 'Save Entry'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
