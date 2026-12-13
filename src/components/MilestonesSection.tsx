import {Award, CheckCircle2, ChevronDown, ChevronUp, Lock} from 'lucide-react';
import {useState} from 'react';
import {type MilestoneBadge} from '../types/moneywise';

interface MilestonesSectionProps {
  milestones: MilestoneBadge[];
}

export function MilestonesSection({milestones}: MilestonesSectionProps) {
  const [isOpen, setIsOpen] = useState(true);
  const unlockedCount = milestones.filter((m) => m.unlocked).length;

  return (
    <section id="milestones" className="pb-8 md:pb-10">
      <div className="w-full max-w-[1360px] mx-auto px-2.5 sm:px-6 lg:px-8">
        <div className="rounded-2xl bg-[#F8F9FE] dark:bg-[#131A2A] border border-[#E5E8F5] dark:border-[#242F47] p-4 sm:p-7">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-[#6D4AFF] text-white flex items-center justify-center shrink-0">
                <Award className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-medium text-[#5B43D6] dark:text-[#A78BFA]">
                  Progress Recognition
                </p>
                <h2 className="font-display font-bold text-xl text-[#111827] dark:text-[#F8FAFC]">
                  Savings Milestones &amp; Badges ({unlockedCount} of {milestones.length} unlocked)
                </h2>
                <p className="text-sm text-[#475569] dark:text-[#CBD5E1] mt-0.5">
                  Earn badges automatically as you build consistent tracking, streaks, and savings
                  habits.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsOpen((prev) => !prev)}
              aria-expanded={isOpen}
              className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[42px] rounded-full bg-white dark:bg-[#182135] border border-[#D8DCEB] dark:border-[#2D3B59] text-xs sm:text-sm font-semibold text-[#111827] dark:text-[#F1F5F9] hover:border-[#6D4AFF] hover:text-[#6D4AFF] dark:hover:border-[#A78BFA] dark:hover:text-[#A78BFA] transition-colors cursor-pointer whitespace-nowrap shrink-0 self-start sm:self-center"
            >
              <span>{isOpen ? 'Hide Savings Milestones' : 'View Savings Milestones'}</span>
              {isOpen ? (
                <ChevronUp className="w-4 h-4" aria-hidden="true" />
              ) : (
                <ChevronDown className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          </div>

          {isOpen && (
            <div className="mt-5 sm:mt-6 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
              {milestones.map((badge) => (
                <div
                  key={badge.id}
                  className={`rounded-xl border p-4 transition-colors ${
                    badge.unlocked
                      ? 'bg-white dark:bg-[#182135] border-[#C9BEFF] dark:border-[#6D4AFF]/60'
                      : 'bg-white/60 dark:bg-[#0F1624] border-[#E5E8F5] dark:border-[#242F47] opacity-85'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      {badge.unlocked ? (
                        <CheckCircle2
                          className="w-5 h-5 text-[#16A34A] dark:text-[#4ADE80] shrink-0"
                          aria-hidden="true"
                        />
                      ) : (
                        <Lock
                          className="w-4 h-4 text-[#94A3B8] dark:text-[#64748B] shrink-0"
                          aria-hidden="true"
                        />
                      )}
                      <h3 className="font-display font-semibold text-sm text-[#111827] dark:text-[#F8FAFC]">
                        {badge.title}
                      </h3>
                    </div>
                    <span
                      className={`text-xs font-medium shrink-0 ${
                        badge.unlocked
                          ? 'text-[#16A34A] dark:text-[#4ADE80]'
                          : 'text-[#64748B] dark:text-[#94A3B8]'
                      }`}
                    >
                      {badge.unlocked ? 'Unlocked' : 'In Progress'}
                    </span>
                  </div>

                  <p className="mt-2 text-xs text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
                    {badge.description}
                  </p>
                  <p className="mt-2.5 text-xs font-mono-num font-medium text-[#5B43D6] dark:text-[#A78BFA]">
                    {badge.progressLabel}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
