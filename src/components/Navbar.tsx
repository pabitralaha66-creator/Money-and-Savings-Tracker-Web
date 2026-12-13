import {ArrowRight, Moon, Sun, Wallet} from 'lucide-react';

interface NavbarProps {
  isDarkMode: boolean;
  onSetDarkMode: (dark: boolean) => void;
  onAddEntry: () => void;
  onOpenProfile: () => void;
  onRestoreOverview: () => void;
}

export function Navbar({
  isDarkMode,
  onSetDarkMode,
  onAddEntry,
  onOpenProfile,
  onRestoreOverview,
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-30 bg-white/95 dark:bg-[#0B0F19]/95 backdrop-blur-md border-b border-[#EAECEF] dark:border-[#1E293B]">
      <div className="w-full max-w-[1360px] mx-auto px-2.5 sm:px-6 lg:px-8 py-2.5 md:py-3 flex items-center justify-between gap-2 md:gap-3 lg:gap-6">
        {/* Zone 1: Single-line Brand wordmark */}
        <a
          href="#overview"
          onClick={onRestoreOverview}
          className="flex items-center gap-2 text-[#111827] dark:text-[#F8FAFC] font-display font-bold text-sm sm:text-base md:text-lg tracking-tight whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6D4AFF] rounded-lg"
        >
          <span className="w-8 h-8 rounded-full bg-[#6D4AFF] text-white flex items-center justify-center shadow-sm">
            <Wallet className="w-4 h-4" aria-hidden="true" />
          </span>
          <span>Moneywise</span>
        </a>

        {/* Zone 2: Clean single-line navigation links (tablet & desktop) */}
        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-2.5 lg:gap-5 px-3 lg:px-5 py-2 rounded-full bg-[#F6F7FB] dark:bg-[#131A2A] border border-[#EAECEF] dark:border-[#242F47] text-xs lg:text-sm font-medium text-[#475569] dark:text-[#CBD5E1]"
        >
          <a
            href="#overview"
            onClick={onRestoreOverview}
            className="hover:text-[#111827] dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            Overview
          </a>
          <a
            href="#analytics"
            onClick={onRestoreOverview}
            className="hover:text-[#111827] dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            Analytics
          </a>
          <a
            href="#goal-alerts"
            onClick={onRestoreOverview}
            className="hover:text-[#111827] dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            Goal &amp; Alerts
          </a>
          <a
            href="#history"
            onClick={onRestoreOverview}
            className="hover:text-[#111827] dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            History
          </a>
          <a
            href="#profile"
            onClick={(e) => {
              e.preventDefault();
              onOpenProfile();
            }}
            className="hover:text-[#111827] dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            Profile &amp; SIP
          </a>
        </nav>

        {/* Zone 3: Explicit DAY / NIGHT two-button toggle + primary Add Entry CTA */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          <div
            role="group"
            aria-label="Theme mode"
            className="inline-flex items-center p-1 rounded-full bg-[#F1F3F9] dark:bg-[#131A2A] border border-[#DCE0EE] dark:border-[#2A3654]"
          >
            <button
              type="button"
              onClick={() => onSetDarkMode(false)}
              aria-pressed={!isDarkMode}
              className={`inline-flex items-center gap-1 px-2.5 sm:px-3 py-1.5 min-h-[34px] rounded-full text-[11px] sm:text-xs font-bold tracking-wide transition-all cursor-pointer whitespace-nowrap ${
                !isDarkMode
                  ? 'bg-white text-[#111827] shadow-xs border border-[#D8DCEB]'
                  : 'text-[#94A3B8] hover:text-white border border-transparent'
              }`}
            >
              <Sun
                className={`w-3.5 h-3.5 ${!isDarkMode ? 'text-[#D97706]' : 'text-[#94A3B8]'}`}
                aria-hidden="true"
              />
              <span>DAY</span>
            </button>

            <button
              type="button"
              onClick={() => onSetDarkMode(true)}
              aria-pressed={isDarkMode}
              className={`inline-flex items-center gap-1 px-2.5 sm:px-3 py-1.5 min-h-[34px] rounded-full text-[11px] sm:text-xs font-bold tracking-wide transition-all cursor-pointer whitespace-nowrap ${
                isDarkMode
                  ? 'bg-[#6D4AFF] text-white shadow-xs border border-[#7C5CFF]'
                  : 'text-[#475569] hover:text-[#111827] border border-transparent'
              }`}
            >
              <Moon
                className={`w-3.5 h-3.5 ${isDarkMode ? 'text-[#FDE68A]' : 'text-[#6D4AFF]'}`}
                aria-hidden="true"
              />
              <span>NIGHT</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onAddEntry}
            className="inline-flex items-center gap-1.5 md:gap-2 pl-3 sm:pl-4 pr-1.5 sm:pr-2 py-1.5 min-h-[40px] rounded-full bg-[#111827] dark:bg-[#6D4AFF] text-white text-xs sm:text-sm font-medium hover:bg-[#1F2937] dark:hover:bg-[#5B38EE] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6D4AFF]"
          >
            <span>Add Entry</span>
            <span className="w-6 h-6 rounded-full bg-white text-[#111827] flex items-center justify-center">
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
