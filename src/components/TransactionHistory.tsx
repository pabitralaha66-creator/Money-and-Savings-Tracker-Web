import {History, Pencil, Plus, RotateCcw, Search, Trash2} from 'lucide-react';
import {useEffect, useMemo, useState} from 'react';
import {ALL_CATEGORIES, type Transaction} from '../types/moneywise';
import {
  addDaysISO,
  formatDisplayDate,
  formatINR,
  getTodayISO,
  sortTransactionsNewestFirst,
} from '../utils/finance';

interface TransactionHistoryProps {
  transactions: Transaction[];
  categoryFilter: string;
  onCategoryFilterChange: (category: string) => void;
  onAddEntry: () => void;
  onEditEntry: (tx: Transaction) => void;
  onDeleteEntry: (id: string) => void;
  onResetSampleData: () => void;
  onClearAllData: () => void;
  showAllTriggerVersion: number;
}

export function TransactionHistory({
  transactions,
  categoryFilter,
  onCategoryFilterChange,
  onAddEntry,
  onEditEntry,
  onDeleteEntry,
  onResetSampleData,
  onClearAllData,
  showAllTriggerVersion,
}: TransactionHistoryProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'in' | 'out'>('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [showAllExpanded, setShowAllExpanded] = useState(true);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  // Whenever user clicks "Show All Saved Records" in hero or here, reset filters & show everything newest first
  const handleShowAllSavedRecords = () => {
    setSearchQuery('');
    setTypeFilter('all');
    onCategoryFilterChange('All');
    setDateFrom('');
    setDateTo('');
    setShowAllExpanded(true);
  };

  useEffect(() => {
    if (showAllTriggerVersion > 0) {
      setSearchQuery('');
      setTypeFilter('all');
      setDateFrom('');
      setDateTo('');
      setShowAllExpanded(true);
    }
  }, [showAllTriggerVersion]);

  const sortedAll = useMemo(() => sortTransactionsNewestFirst(transactions), [transactions]);

  const filteredTransactions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return sortedAll.filter((tx) => {
      if (typeFilter !== 'all' && tx.type !== typeFilter) return false;
      if (categoryFilter !== 'All' && tx.category !== categoryFilter) return false;
      if (dateFrom && tx.date < dateFrom) return false;
      if (dateTo && tx.date > dateTo) return false;
      if (q) {
        const hay = `${tx.category} ${tx.note} ${tx.amount} ${tx.date} ${
          tx.type === 'in' ? 'received income' : 'spent expense'
        }`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [sortedAll, typeFilter, categoryFilter, dateFrom, dateTo, searchQuery]);

  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    typeFilter !== 'all' ||
    categoryFilter !== 'All' ||
    Boolean(dateFrom) ||
    Boolean(dateTo);

  const visibleTransactions = showAllExpanded
    ? filteredTransactions
    : filteredTransactions.slice(0, 5);

  const handleFilterThisWeek = () => {
    const today = getTodayISO();
    setDateFrom(addDaysISO(today, -6));
    setDateTo(today);
    setShowAllExpanded(true);
  };

  return (
    <section id="history" className="pb-8 md:pb-12">
      <div className="w-full max-w-[1360px] mx-auto px-2.5 sm:px-6 lg:px-8">
        <div className="rounded-2xl bg-white border border-[#EAECEF] p-4 sm:p-7">
          {/* Header Row */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-[#F1F5F9]">
            <div>
              <p className="text-xs font-medium text-[#6D4AFF]">Saved History</p>
              <h2 className="font-display font-bold text-2xl text-[#111827] tracking-tight">
                All Transactions ({filteredTransactions.length}
                {hasActiveFilters ? ` of ${transactions.length}` : ''})
              </h2>
              <p className="text-sm text-[#64748B] mt-0.5">
                Sorted newest first and saved automatically in your browser.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleShowAllSavedRecords}
                className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[42px] rounded-full bg-[#F4F5FB] hover:bg-[#EAECEF] text-[#111827] text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <History className="w-4 h-4 text-[#6D4AFF]" aria-hidden="true" />
                <span>Show All Saved Records</span>
              </button>

              <button
                type="button"
                onClick={onAddEntry}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[42px] rounded-full bg-[#6D4AFF] hover:bg-[#5B38EE] text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>Add Entry</span>
              </button>
            </div>
          </div>

          {/* Search & Filter Controls */}
          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-6 lg:grid-cols-12 gap-2.5 lg:gap-3">
            {/* Search box */}
            <div className="md:col-span-3 lg:col-span-4 relative">
              <Search
                className="w-4 h-4 text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <label htmlFor="history-search" className="sr-only">
                Search records
              </label>
              <input
                id="history-search"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search category, note, or ₹ amount..."
                className="w-full pl-10 pr-3.5 py-2.5 min-h-[42px] rounded-xl border border-[#D8DCEB] text-sm text-[#111827] focus:outline-none focus:border-[#6D4AFF]"
              />
            </div>

            {/* Type filter */}
            <div className="md:col-span-3 lg:col-span-3 flex items-center gap-1 p-1 rounded-xl bg-[#F6F7FB] border border-[#EAECEF]">
              {(
                [
                  {value: 'all', label: 'All'},
                  {value: 'in', label: 'In'},
                  {value: 'out', label: 'Out'},
                ] as const
              ).map((tab) => (
                <button
                  key={tab.value}
                  type="button"
                  onClick={() => setTypeFilter(tab.value)}
                  className={`flex-1 py-1.5 min-h-[34px] rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    typeFilter === tab.value
                      ? 'bg-white text-[#111827] shadow-xs'
                      : 'text-[#64748B] hover:text-[#111827]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Category filter */}
            <div className="md:col-span-2 lg:col-span-2">
              <label htmlFor="history-category-filter" className="sr-only">
                Filter by category
              </label>
              <select
                id="history-category-filter"
                value={categoryFilter}
                onChange={(e) => onCategoryFilterChange(e.target.value)}
                className="w-full px-3 py-2.5 min-h-[42px] rounded-xl border border-[#D8DCEB] text-sm text-[#111827] bg-white focus:outline-none focus:border-[#6D4AFF]"
              >
                <option value="All">All Categories</option>
                {ALL_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {/* Date range */}
            <div className="sm:col-span-2 md:col-span-4 lg:col-span-3 grid grid-cols-2 sm:flex sm:items-center gap-2">
              <label htmlFor="filter-date-from" className="sr-only">
                From date
              </label>
              <input
                id="filter-date-from"
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                title="From date"
                className="w-full min-w-0 px-2.5 py-2 min-h-[42px] rounded-xl border border-[#D8DCEB] text-xs text-[#111827] focus:outline-none focus:border-[#6D4AFF]"
              />
              <span className="hidden sm:inline text-xs text-[#94A3B8] shrink-0">to</span>
              <label htmlFor="filter-date-to" className="sr-only">
                To date
              </label>
              <input
                id="filter-date-to"
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                title="To date"
                className="w-full min-w-0 px-2.5 py-2 min-h-[42px] rounded-xl border border-[#D8DCEB] text-xs text-[#111827] focus:outline-none focus:border-[#6D4AFF]"
              />
            </div>
          </div>

          {/* Quick filter presets */}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleFilterThisWeek}
                className="px-3 py-1.5 rounded-full bg-[#F6F7FB] hover:bg-[#ECEEF8] text-[#475569] font-medium cursor-pointer"
              >
                This Week (Last 7 Days)
              </button>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleShowAllSavedRecords}
                  className="px-3 py-1.5 rounded-full text-[#6D4AFF] hover:bg-[#F3F0FF] font-medium cursor-pointer"
                >
                  Clear Filters
                </button>
              )}
            </div>

            {filteredTransactions.length > 5 && (
              <button
                type="button"
                onClick={() => setShowAllExpanded((prev) => !prev)}
                className="text-xs font-medium text-[#6D4AFF] hover:underline cursor-pointer"
              >
                {showAllExpanded
                  ? 'Show Compact View (Top 5)'
                  : `Expand All ${filteredTransactions.length} Records`}
              </button>
            )}
          </div>

          {/* Records List */}
          {visibleTransactions.length === 0 ? (
            <div className="mt-6 py-12 px-4 rounded-2xl bg-[#FAFBFD] border border-dashed border-[#D8DCEB] text-center">
              <p className="font-display font-semibold text-base text-[#111827]">
                {transactions.length === 0
                  ? 'No saved records yet'
                  : 'No records match your current filters'}
              </p>
              <p className="text-sm text-[#64748B] mt-1">
                {transactions.length === 0
                  ? 'Add your first pocket money or expense entry to start tracking.'
                  : 'Try clearing your filters or searching with a different keyword.'}
              </p>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
                {transactions.length === 0 ? (
                  <button
                    type="button"
                    onClick={onAddEntry}
                    className="px-5 py-2.5 min-h-[42px] rounded-full bg-[#6D4AFF] text-white text-sm font-semibold hover:bg-[#5B38EE] cursor-pointer"
                  >
                    Log First Entry
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleShowAllSavedRecords}
                    className="px-5 py-2.5 min-h-[42px] rounded-full bg-white border border-[#D8DCEB] text-sm font-semibold text-[#111827] hover:border-[#6D4AFF] cursor-pointer"
                  >
                    Show All Saved Records
                  </button>
                )}
              </div>
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden md:block mt-5 overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#EAECEF] text-xs font-semibold text-[#64748B]">
                      <th className="py-3 pr-2.5 lg:pr-4">Date</th>
                      <th className="py-3 px-2.5 lg:px-4">Type</th>
                      <th className="py-3 px-2.5 lg:px-4">Category</th>
                      <th className="py-3 px-2.5 lg:px-4">Note</th>
                      <th className="py-3 px-2.5 lg:px-4 text-right">Amount (₹)</th>
                      <th className="py-3 pl-2.5 lg:pl-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1F5F9] text-sm">
                    {visibleTransactions.map((tx) => {
                      const isIn = tx.type === 'in';
                      const isConfirming = confirmDeleteId === tx.id;
                      return (
                        <tr key={tx.id} className="hover:bg-[#FAFBFD] transition-colors">
                          <td className="py-3.5 pr-2.5 lg:pr-4 font-mono-num text-xs text-[#475569] whitespace-nowrap">
                            {formatDisplayDate(tx.date)}
                          </td>
                          <td className="py-3.5 px-2.5 lg:px-4 whitespace-nowrap">
                            <span
                              className={`text-xs font-semibold ${
                                isIn ? 'text-[#16A34A]' : 'text-[#475569]'
                              }`}
                            >
                              {isIn ? 'Money In' : 'Money Out'}
                            </span>
                          </td>
                          <td className="py-3.5 px-2.5 lg:px-4 font-medium text-[#111827] whitespace-nowrap">
                            {tx.category}
                          </td>
                          <td className="py-3.5 px-2.5 lg:px-4 text-[#475569] max-w-[160px] lg:max-w-xs truncate">
                            {tx.note || '—'}
                          </td>
                          <td
                            className={`py-3.5 px-2.5 lg:px-4 text-right font-mono-num font-semibold whitespace-nowrap ${
                              isIn ? 'text-[#16A34A]' : 'text-[#111827]'
                            }`}
                          >
                            {isIn ? '+' : '-'}
                            {formatINR(tx.amount)}
                          </td>
                          <td className="py-3.5 pl-2.5 lg:pl-4 text-right whitespace-nowrap">
                            {isConfirming ? (
                              <div className="inline-flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => {
                                    onDeleteEntry(tx.id);
                                    setConfirmDeleteId(null);
                                  }}
                                  className="px-2.5 py-1 rounded-lg bg-[#DC2626] text-white text-xs font-semibold cursor-pointer"
                                >
                                  Confirm
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="px-2.5 py-1 rounded-lg border border-[#D8DCEB] text-xs text-[#475569] cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => onEditEntry(tx)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#475569] hover:text-[#6D4AFF] hover:bg-[#F3F0FF] cursor-pointer"
                                  aria-label={`Edit ${tx.category} entry`}
                                >
                                  <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                                  <span>Edit</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(tx.id)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#64748B] hover:text-[#DC2626] hover:bg-[#FEF2F2] cursor-pointer"
                                  aria-label={`Delete ${tx.category} entry`}
                                >
                                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                                  <span>Delete</span>
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile Card Stack (Zero Horizontal Overflow) */}
              <div className="md:hidden mt-5 space-y-3">
                {visibleTransactions.map((tx) => {
                  const isIn = tx.type === 'in';
                  const isConfirming = confirmDeleteId === tx.id;
                  return (
                    <div
                      key={tx.id}
                      className="rounded-xl border border-[#EAECEF] bg-[#FAFBFD] p-4 space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="font-semibold text-sm text-[#111827] truncate">
                            {tx.category}
                          </p>
                          <p className="text-xs text-[#64748B] mt-0.5">
                            {isIn ? 'Money In' : 'Money Out'} · {formatDisplayDate(tx.date)}
                          </p>
                        </div>
                        <span
                          className={`font-mono-num font-bold text-base shrink-0 ${
                            isIn ? 'text-[#16A34A]' : 'text-[#111827]'
                          }`}
                        >
                          {isIn ? '+' : '-'}
                          {formatINR(tx.amount)}
                        </span>
                      </div>

                      {tx.note && <p className="text-xs text-[#475569]">{tx.note}</p>}

                      <div className="pt-2 border-t border-[#EAECEF] flex items-center justify-end gap-2">
                        {isConfirming ? (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                onDeleteEntry(tx.id);
                                setConfirmDeleteId(null);
                              }}
                              className="px-3 py-2 min-h-[40px] rounded-lg bg-[#DC2626] text-white text-xs font-semibold cursor-pointer"
                            >
                              Confirm Delete
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-3 py-2 min-h-[40px] rounded-lg border border-[#D8DCEB] bg-white text-xs text-[#475569] cursor-pointer"
                            >
                              Cancel
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => onEditEntry(tx)}
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-lg bg-white border border-[#D8DCEB] text-xs font-medium text-[#111827] cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(tx.id)}
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-lg bg-white border border-[#FECACA] text-xs font-medium text-[#DC2626] cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Delete</span>
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {/* Browser Storage Controls */}
          <div className="mt-6 pt-5 border-t border-[#F1F5F9] flex flex-wrap items-center justify-between gap-3 text-xs text-[#64748B]">
            <span>Sample fictional dataset included for quick testing.</span>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onResetSampleData}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#475569] hover:text-[#6D4AFF] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Restore Sample Data</span>
              </button>

              {transactions.length > 0 &&
                (confirmClearAll ? (
                  <span className="inline-flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onClearAllData();
                        setConfirmClearAll(false);
                      }}
                      className="text-xs font-semibold text-[#DC2626] hover:underline cursor-pointer"
                    >
                      Confirm Clear All
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmClearAll(false)}
                      className="text-xs text-[#64748B] hover:underline cursor-pointer"
                    >
                      Cancel
                    </button>
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmClearAll(true)}
                    className="text-xs font-medium text-[#DC2626] hover:underline cursor-pointer"
                  >
                    Clear All Records
                  </button>
                ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
