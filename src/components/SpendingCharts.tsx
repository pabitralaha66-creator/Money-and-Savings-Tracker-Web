import {useState} from 'react';
import {type DashboardMetrics, formatDisplayDate, formatINR} from '../utils/finance';

interface SpendingChartsProps {
  metrics: DashboardMetrics;
  activeCategoryFilter: string;
  onSelectCategoryFilter: (category: string) => void;
}

export function SpendingCharts({
  metrics,
  activeCategoryFilter,
  onSelectCategoryFilter,
}: SpendingChartsProps) {
  const [hoveredCategory, setHoveredCategory] = useState<string | null>(null);
  const [hoveredDay, setHoveredDay] = useState<string | null>(null);

  // Donut SVG geometry
  const radius = 64;
  const strokeWidth = 22;
  const circumference = 2 * Math.PI * radius;

  let accumulatedOffset = 0;
  const segments = metrics.categoryBreakdown.map((item) => {
    const fraction = metrics.totalSpent > 0 ? item.amount / metrics.totalSpent : 0;
    const dashLength = fraction * circumference;
    const offset = accumulatedOffset;
    accumulatedOffset += dashLength;
    return {
      ...item,
      dashArray: `${dashLength} ${circumference}`,
      dashOffset: -offset,
    };
  });

  const maxWeeklyAmount = Math.max(
    100,
    ...metrics.weeklySeries.flatMap((d) => [d.received, d.spent]),
  );

  const activeCategoryObj = metrics.categoryBreakdown.find(
    (c) => c.category === (hoveredCategory || activeCategoryFilter),
  );

  return (
    <section id="analytics" className="pb-8 md:pb-10">
      <div className="w-full max-w-[1360px] mx-auto px-2.5 sm:px-6 lg:px-8">
        <div className="mb-4 sm:mb-5 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <p className="text-xs font-medium text-[#6D4AFF] dark:text-[#A78BFA]">
              Spending Analytics
            </p>
            <h2 className="font-display font-bold text-2xl sm:text-[28px] text-[#111827] dark:text-[#F8FAFC] tracking-tight">
              Where Your Rupees Go
            </h2>
          </div>
          <p className="text-sm text-[#64748B] dark:text-[#94A3B8]">
            Click any category to filter your saved records below.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 lg:gap-6 items-stretch">
          {/* Spending by Category Donut + Legend */}
          <div className="md:col-span-7 rounded-2xl bg-white dark:bg-[#131A2A] border border-[#EAECEF] dark:border-[#242F47] p-4 sm:p-5 lg:p-6 flex flex-col justify-between">
            <div className="flex items-center justify-between gap-2 mb-4">
              <h3 className="font-display font-semibold text-base text-[#111827] dark:text-[#F8FAFC]">
                Spending by Category
              </h3>
              {activeCategoryFilter !== 'All' && (
                <button
                  type="button"
                  onClick={() => onSelectCategoryFilter('All')}
                  className="text-xs font-medium text-[#6D4AFF] dark:text-[#A78BFA] hover:underline cursor-pointer"
                >
                  Clear filter ({activeCategoryFilter})
                </button>
              )}
            </div>

            {metrics.categoryBreakdown.length === 0 ? (
              <div className="py-12 text-center">
                <p className="text-sm font-medium text-[#111827] dark:text-[#F8FAFC]">
                  No expenses logged yet
                </p>
                <p className="text-xs text-[#64748B] dark:text-[#94A3B8] mt-1">
                  Record an expense (Money Out) to visualize your category breakdown.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-12 md:grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-center">
                {/* Donut Chart */}
                <div className="sm:col-span-5 md:col-span-1 lg:col-span-5 flex items-center justify-center">
                  <div className="relative w-44 h-44 flex items-center justify-center">
                    <svg
                      viewBox="0 0 180 180"
                      className="w-full h-full -rotate-90"
                      role="img"
                      aria-label="Spending by category chart"
                    >
                      <circle
                        cx="90"
                        cy="90"
                        r={radius}
                        fill="transparent"
                        className="stroke-[#F1F5F9] dark:stroke-[#242F47]"
                        strokeWidth={strokeWidth}
                      />
                      {segments.map((seg) => {
                        const isDimmed =
                          hoveredCategory !== null && hoveredCategory !== seg.category;
                        return (
                          <circle
                            key={seg.category}
                            cx="90"
                            cy="90"
                            r={radius}
                            fill="transparent"
                            stroke={seg.color}
                            strokeWidth={
                              hoveredCategory === seg.category ? strokeWidth + 4 : strokeWidth
                            }
                            strokeDasharray={seg.dashArray}
                            strokeDashoffset={seg.dashOffset}
                            className="transition-all duration-200 cursor-pointer"
                            style={{opacity: isDimmed ? 0.35 : 1}}
                            onMouseEnter={() => setHoveredCategory(seg.category)}
                            onMouseLeave={() => setHoveredCategory(null)}
                            onClick={() =>
                              onSelectCategoryFilter(
                                activeCategoryFilter === seg.category ? 'All' : seg.category,
                              )
                            }
                          />
                        );
                      })}
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none px-4">
                      <span className="text-[11px] font-medium text-[#64748B] dark:text-[#94A3B8] truncate max-w-[100px]">
                        {activeCategoryObj ? activeCategoryObj.category : 'Total Spent'}
                      </span>
                      <span className="font-mono-num text-base font-bold text-[#111827] dark:text-[#F8FAFC] mt-0.5">
                        {formatINR(
                          activeCategoryObj ? activeCategoryObj.amount : metrics.totalSpent,
                        )}
                      </span>
                      {activeCategoryObj && (
                        <span className="font-mono-num text-[11px] font-semibold text-[#6D4AFF] dark:text-[#A78BFA]">
                          {activeCategoryObj.sharePercent}%
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Category Breakdown List */}
                <div className="sm:col-span-7 md:col-span-1 lg:col-span-7 space-y-2.5">
                  {metrics.categoryBreakdown.map((cat) => {
                    const isSelected = activeCategoryFilter === cat.category;
                    return (
                      <button
                        key={cat.category}
                        type="button"
                        onMouseEnter={() => setHoveredCategory(cat.category)}
                        onMouseLeave={() => setHoveredCategory(null)}
                        onClick={() =>
                          onSelectCategoryFilter(isSelected ? 'All' : cat.category)
                        }
                        className={`w-full text-left rounded-xl px-3.5 py-2.5 border transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-[#F3F0FF] dark:bg-[#231D46] border-[#6D4AFF] dark:border-[#A78BFA]'
                            : 'bg-[#FAFBFD] dark:bg-[#182135] border-[#EEF0F6] dark:border-[#26324B] hover:border-[#CBD5E1] dark:hover:border-[#475569]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 text-sm">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span
                              className="w-3 h-3 rounded-sm shrink-0"
                              style={{backgroundColor: cat.color}}
                              aria-hidden="true"
                            />
                            <span className="font-medium text-[#111827] dark:text-[#F8FAFC] truncate">
                              {cat.category}
                            </span>
                            <span className="text-xs text-[#64748B] dark:text-[#94A3B8] whitespace-nowrap">
                              · {cat.count} {cat.count === 1 ? 'entry' : 'entries'}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 shrink-0 font-mono-num">
                            <span className="font-semibold text-[#111827] dark:text-[#F8FAFC]">
                              {formatINR(cat.amount)}
                            </span>
                            <span className="text-xs text-[#64748B] dark:text-[#94A3B8] w-9 text-right">
                              {cat.sharePercent}%
                            </span>
                          </div>
                        </div>
                        <div className="mt-2 w-full h-1.5 rounded-full bg-[#E8ECF4] dark:bg-[#242F47] overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-300"
                            style={{
                              width: `${cat.sharePercent}%`,
                              backgroundColor: cat.color,
                            }}
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Weekly 7-Day Activity Chart */}
          <div className="md:col-span-5 rounded-2xl bg-white dark:bg-[#131A2A] border border-[#EAECEF] dark:border-[#242F47] p-4 sm:p-5 lg:p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display font-semibold text-base text-[#111827] dark:text-[#F8FAFC]">
                  This Week (Last 7 Days)
                </h3>
                <div className="flex items-center gap-3 text-xs text-[#475569] dark:text-[#CBD5E1]">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-sm bg-[#10B981]" aria-hidden="true" />
                    In
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-sm bg-[#6D4AFF]" aria-hidden="true" />
                    Out
                  </span>
                </div>
              </div>
              <p className="text-xs text-[#64748B] dark:text-[#94A3B8] mt-1">
                Includes today and the 6 days before ({formatDisplayDate(metrics.thisWeekStart)} –
                Today)
              </p>
            </div>

            <div className="mt-6 h-48 flex items-end justify-between gap-2 pt-4 border-b border-[#EAECEF] dark:border-[#242F47] pb-2">
              {metrics.weeklySeries.map((point) => {
                const inPct = Math.round((point.received / maxWeeklyAmount) * 100);
                const outPct = Math.round((point.spent / maxWeeklyAmount) * 100);
                const isHovered = hoveredDay === point.date;

                return (
                  <div
                    key={point.date}
                    onMouseEnter={() => setHoveredDay(point.date)}
                    onMouseLeave={() => setHoveredDay(null)}
                    className="relative flex-1 h-full flex flex-col items-center justify-end gap-1.5 group"
                  >
                    {isHovered && (
                      <div className="absolute -top-10 left-1/2 -translate-x-1/2 z-10 whitespace-nowrap rounded-lg bg-[#111827] dark:bg-[#F8FAFC] text-white dark:text-[#0F172A] text-[11px] font-mono-num px-2.5 py-1 shadow-md pointer-events-none">
                        In {formatINR(point.received)} · Out {formatINR(point.spent)}
                      </div>
                    )}
                    <div className="w-full h-36 flex items-end justify-center gap-1">
                      <div
                        className="w-2.5 sm:w-3 rounded-t-md bg-[#10B981] transition-all duration-200"
                        style={{
                          height: point.received > 0 ? `${Math.max(8, inPct)}%` : '3px',
                          opacity: point.received > 0 ? 1 : 0.25,
                        }}
                        title={`Received: ${formatINR(point.received)}`}
                      />
                      <div
                        className="w-2.5 sm:w-3 rounded-t-md bg-[#6D4AFF] transition-all duration-200"
                        style={{
                          height: point.spent > 0 ? `${Math.max(8, outPct)}%` : '3px',
                          opacity: point.spent > 0 ? 1 : 0.25,
                        }}
                        title={`Spent: ${formatINR(point.spent)}`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-2 flex items-center justify-between gap-2 text-[11px] font-medium text-[#64748B] dark:text-[#94A3B8]">
              {metrics.weeklySeries.map((point) => (
                <span key={point.date} className="flex-1 text-center truncate">
                  {point.shortLabel}
                </span>
              ))}
            </div>

            <div className="mt-4 pt-3 border-t border-[#F1F5F9] dark:border-[#242F47] flex items-center justify-between text-xs text-[#475569] dark:text-[#CBD5E1]">
              <span>
                Received:{' '}
                <strong className="font-mono-num text-[#111827] dark:text-[#F8FAFC]">
                  {formatINR(metrics.thisWeekReceived)}
                </strong>
              </span>
              <span>
                Spent:{' '}
                <strong className="font-mono-num text-[#111827] dark:text-[#F8FAFC]">
                  {formatINR(metrics.thisWeekSpent)}
                </strong>
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
