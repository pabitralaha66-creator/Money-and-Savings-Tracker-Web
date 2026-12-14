import {
  BarChart3,
  Compass,
  History,
  LayoutDashboard,
  Target,
  User,
} from 'lucide-react';

export type MobileSection =
  | 'overview'
  | 'charts'
  | 'goal'
  | 'history'
  | 'coach'
  | 'profile';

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
  {id: 'profile', label: 'Profile', icon: User},
];

export function MobileBottomTabBar({
  activeSection,
  onSelectSection,
}: MobileBottomTabBarProps) {
  return (
    <nav
      aria-label="Mobile quick navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-[#0F1624]/95 backdrop-blur-md border-t border-[#E5E7EB] dark:border-[#242F47] pb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid grid-cols-6 items-center h-14">
        {BOTTOM_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeSection === tab.id;

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectSection(tab.id)}
              className={`flex flex-col items-center justify-center gap-0.5 h-full min-h-[44px] px-0.5 transition-colors cursor-pointer ${
                isActive
                  ? 'text-[#6D4AFF] dark:text-[#A78BFA]'
                  : 'text-[#64748B] dark:text-[#94A3B8] hover:text-[#111827] dark:hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />
              <span className="text-[10px] sm:text-[11px] font-semibold leading-none truncate max-w-full">
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
