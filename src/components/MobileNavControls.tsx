import {
  Award,
  BarChart3,
  Compass,
  History,
  LayoutDashboard,
  Target,
} from 'lucide-react';

export type MobileSection =
  | 'overview'
  | 'charts'
  | 'goal'
  | 'milestones'
  | 'history'
  | 'coach';

interface MobileSectionSwitcherProps {
  activeSection: MobileSection;
  onSelectSection: (section: MobileSection) => void;
  totalRecords: number;
  unlockedMilestones: number;
}

const SECTION_BUTTONS: Array<{
  id: MobileSection;
  label: string;
  icon: typeof LayoutDashboard;
}> = [
  {id: 'overview', label: 'Overview', icon: LayoutDashboard},
  {id: 'charts', label: 'Charts', icon: BarChart3},
  {id: 'goal', label: 'Goal & Alerts', icon: Target},
  {id: 'milestones', label: 'Milestones', icon: Award},
  {id: 'history', label: 'History', icon: History},
  {id: 'coach', label: 'AI Coach', icon: Compass},
];

export function MobileSectionSwitcher({
  activeSection,
  onSelectSection,
  totalRecords,
  unlockedMilestones,
}: MobileSectionSwitcherProps) {
  return (
    <div className="md:hidden px-2.5 pt-2.5 pb-1.5">
      <div
        role="tablist"
        aria-label="App sections"
        className="grid grid-cols-3 gap-1 p-1 rounded-2xl bg-[#F4F5FB] border border-[#E5E8F5]"
      >
        {SECTION_BUTTONS.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;
          const suffix =
            item.id === 'history'
              ? ` (${totalRecords})`
              : item.id === 'milestones'
                ? ` (${unlockedMilestones})`
                : '';

          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onSelectSection(item.id)}
              className={`flex items-center justify-center gap-1 px-1.5 py-2 min-h-[44px] rounded-xl text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer ${
                isActive
                  ? 'bg-[#6D4AFF] text-white shadow-xs'
                  : 'bg-white/80 text-[#475569] hover:text-[#111827]'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">
                {item.label}
                {suffix}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

interface MobileBottomTabBarProps {
  activeSection: MobileSection;
  onSelectSection: (section: MobileSection) => void;
}

const BOTTOM_TABS: Array<{
  id: MobileSection;
  label: string;
  icon: typeof LayoutDashboard;
}> = [
  {id: 'overview', label: 'Overview', icon: LayoutDashboard},
  {id: 'charts', label: 'Charts', icon: BarChart3},
  {id: 'goal', label: 'Goal', icon: Target},
  {id: 'history', label: 'History', icon: History},
  {id: 'coach', label: 'Coach', icon: Compass},
];

export function MobileBottomTabBar({
  activeSection,
  onSelectSection,
}: MobileBottomTabBarProps) {
  return (
    <nav
      aria-label="Mobile quick navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E5E7EB] pb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid grid-cols-5 items-center h-14">
        {BOTTOM_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive =
            activeSection === tab.id ||
            (tab.id === 'goal' && activeSection === 'milestones');

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectSection(tab.id)}
              className={`flex flex-col items-center justify-center gap-0.5 h-full min-h-[44px] transition-colors cursor-pointer ${
                isActive ? 'text-[#6D4AFF]' : 'text-[#64748B] hover:text-[#111827]'
              }`}
            >
              <Icon className="w-5 h-5" aria-hidden="true" />
              <span className="text-[11px] font-semibold leading-none">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
