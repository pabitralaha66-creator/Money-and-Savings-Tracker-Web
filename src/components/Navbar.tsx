import {ArrowRight, Wallet} from 'lucide-react';

interface NavbarProps {
  onAddEntry: () => void;
  onOpenProfile: () => void;
  onRestoreOverview: () => void;
}

export function Navbar({onAddEntry, onOpenProfile, onRestoreOverview}: NavbarProps) {
  return (
    <header className="md:sticky md:top-0 z-30 bg-white/90 backdrop-blur-md border-b border-[#EAECEF]">
      <div className="w-full max-w-[1360px] mx-auto px-3 sm:px-6 lg:px-8 py-2.5 md:py-3 flex items-center justify-between gap-3 md:gap-4 lg:gap-8">
        {/* Zone 1: Single-line Brand wordmark */}
        <a
          href="#overview"
          onClick={onRestoreOverview}
          className="flex items-center gap-2.5 text-[#111827] font-display font-bold text-base md:text-lg tracking-tight whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6D4AFF] rounded-lg"
        >
          <span className="w-8 h-8 rounded-full bg-[#6D4AFF] text-white flex items-center justify-center shadow-sm">
            <Wallet className="w-4 h-4" aria-hidden="true" />
          </span>
          <span>Moneywise</span>
        </a>

        {/* Zone 2: Clean single-line navigation links (tablet & desktop) */}
        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-3.5 lg:gap-6 px-3.5 lg:px-5 py-2 rounded-full bg-[#F6F7FB] border border-[#EAECEF] text-xs lg:text-sm font-medium text-[#475569]"
        >
          <a
            href="#overview"
            onClick={onRestoreOverview}
            className="hover:text-[#111827] transition-colors whitespace-nowrap shrink-0"
          >
            Overview
          </a>
          <a
            href="#analytics"
            onClick={onRestoreOverview}
            className="hover:text-[#111827] transition-colors whitespace-nowrap shrink-0"
          >
            Analytics
          </a>
          <a
            href="#goal-alerts"
            onClick={onRestoreOverview}
            className="hover:text-[#111827] transition-colors whitespace-nowrap shrink-0"
          >
            Goal &amp; Alerts
          </a>
          <a
            href="#history"
            onClick={onRestoreOverview}
            className="hover:text-[#111827] transition-colors whitespace-nowrap shrink-0"
          >
            History
          </a>
          <a
            href="#profile"
            onClick={(e) => {
              e.preventDefault();
              onOpenProfile();
            }}
            className="hover:text-[#111827] transition-colors whitespace-nowrap shrink-0"
          >
            Profile &amp; SIP
          </a>
        </nav>

        {/* Zone 3: Single primary CTA matching the theme dark capsule */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onAddEntry}
            className="inline-flex items-center gap-2 md:gap-2.5 pl-3.5 md:pl-4 pr-1.5 md:pr-2 py-1.5 min-h-[44px] md:min-h-[40px] rounded-full bg-[#111827] text-white text-xs sm:text-sm font-medium hover:bg-[#1F2937] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6D4AFF]"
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
