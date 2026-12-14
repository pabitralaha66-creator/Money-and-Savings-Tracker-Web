import {useEffect, useMemo, useState} from 'react';
import {AiMoneyCoach} from './components/AiMoneyCoach';
import {GoalAndAlerts} from './components/GoalAndAlerts';
import {GoalModal} from './components/GoalModal';
import {HeroOverview} from './components/HeroOverview';
import {KpiAndBudgetStrip} from './components/KpiAndBudgetStrip';
import {MilestonesSection} from './components/MilestonesSection';
import {
  MobileBottomTabBar,
  type MobileSection,
} from './components/MobileNavControls';
import {Navbar} from './components/Navbar';
import {ProfileAndSipSection} from './components/ProfileAndSipSection';
import {ProfileModal} from './components/ProfileModal';
import {
  type AlertsPopupTrigger,
  SmartAlertsModal,
} from './components/SmartAlertsModal';
import {SpendingCharts} from './components/SpendingCharts';
import {TransactionHistory} from './components/TransactionHistory';
import {TransactionModal} from './components/TransactionModal';
import {
  type MoneywiseState,
  type SavingsGoal,
  type Transaction,
  type TransactionType,
  type UserProfile,
} from './types/moneywise';
import {
  computeDashboardMetrics,
  createSampleState,
  loadMoneywiseState,
  saveMoneywiseState,
} from './utils/finance';

export default function App() {
  const [state, setState] = useState<MoneywiseState>(() => loadMoneywiseState());
  const [txModalOpen, setTxModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);
  const [goalModalOpen, setGoalModalOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [profileExpanded, setProfileExpanded] = useState(false);
  const [alertsPopupOpen, setAlertsPopupOpen] = useState(true);
  const [alertsTrigger, setAlertsTrigger] = useState<AlertsPopupTrigger>({kind: 'welcome'});
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [showAllTriggerVersion, setShowAllTriggerVersion] = useState(0);
  const [lastDeletedTx, setLastDeletedTx] = useState<Transaction | null>(null);
  const [mobileSection, setMobileSection] = useState<MobileSection>('overview');
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem('moneywise_theme_v1') === 'dark';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    saveMoneywiseState(state);
  }, [state]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDarkMode);
    try {
      localStorage.setItem('moneywise_theme_v1', isDarkMode ? 'dark' : 'light');
    } catch {
      // Ignore storage quota errors
    }
  }, [isDarkMode]);

  const handleSetDarkMode = (dark: boolean) => {
    setIsDarkMode(dark);
  };

  const metrics = useMemo(() => computeDashboardMetrics(state), [state]);

  const handleSelectMobileSection = (section: MobileSection) => {
    setMobileSection(section);
    if (section === 'profile') {
      setProfileExpanded(true);
    } else if (typeof window !== 'undefined' && window.innerWidth < 768) {
      setProfileExpanded(false);
    }
    if (typeof window !== 'undefined' && window.innerWidth < 768) {
      window.scrollTo({top: 0, behavior: 'smooth'});
    }
  };

  const handleOpenProfile = () => {
    setProfileExpanded(true);
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const handleRestoreOverview = () => {
    setProfileExpanded(false);
    if (mobileSection === 'profile') {
      setMobileSection('overview');
    }
  };

  const handleToggleProfileExpand = (expanded: boolean) => {
    setProfileExpanded(expanded);
    if (!expanded && mobileSection === 'profile') {
      setMobileSection('overview');
    }
  };

  const handleOpenAlertsManual = () => {
    setAlertsTrigger({kind: 'manual'});
    setAlertsPopupOpen(true);
  };

  const handleOpenAddModal = () => {
    setEditingTx(null);
    setTxModalOpen(true);
  };

  const handleOpenEditModal = (tx: Transaction) => {
    setEditingTx(tx);
    setTxModalOpen(true);
  };

  const handleSaveTransaction = (data: {
    id?: string;
    date: string;
    type: TransactionType;
    category: string;
    amount: number;
    note: string;
  }) => {
    setState((prev) => {
      if (data.id) {
        return {
          ...prev,
          transactions: prev.transactions.map((tx) =>
            tx.id === data.id
              ? {
                  ...tx,
                  date: data.date,
                  type: data.type,
                  category: data.category,
                  amount: data.amount,
                  note: data.note,
                }
              : tx,
          ),
        };
      }

      const newTx: Transaction = {
        id:
          typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
            ? crypto.randomUUID()
            : `tx-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        date: data.date,
        type: data.type,
        category: data.category,
        amount: data.amount,
        note: data.note,
        createdAt: Date.now(),
      };

      return {
        ...prev,
        transactions: [newTx, ...prev.transactions],
      };
    });

    // Show automatic Smart Alerts pop-up whenever Money In or Money Out is filled
    setAlertsTrigger({
      kind: 'transaction',
      txType: data.type,
      amount: data.amount,
      category: data.category,
      isEdit: Boolean(data.id),
    });
    setAlertsPopupOpen(true);
  };

  const handleDeleteTransaction = (id: string) => {
    const target = state.transactions.find((t) => t.id === id) || null;
    if (target) {
      setLastDeletedTx(target);
    }
    setState((prev) => ({
      ...prev,
      transactions: prev.transactions.filter((t) => t.id !== id),
    }));
  };

  const handleUndoDelete = () => {
    if (!lastDeletedTx) return;
    const restored = lastDeletedTx;
    setLastDeletedTx(null);
    setState((prev) => ({
      ...prev,
      transactions: [restored, ...prev.transactions],
    }));
  };

  const handleSaveGoal = (nextGoal: SavingsGoal) => {
    setState((prev) => ({
      ...prev,
      goal: nextGoal,
    }));
  };

  const handleUpdateBudget = (nextBudget: number) => {
    setState((prev) => ({
      ...prev,
      monthlyBudget: nextBudget,
    }));
  };

  const handleUpdateProfile = (nextProfile: UserProfile) => {
    setState((prev) => ({
      ...prev,
      profile: nextProfile,
    }));
  };

  const handleResetSampleData = () => {
    setLastDeletedTx(null);
    setCategoryFilter('All');
    setState(createSampleState());
  };

  const handleClearAllData = () => {
    setLastDeletedTx(null);
    setCategoryFilter('All');
    setState((prev) => ({
      ...prev,
      transactions: [],
    }));
  };

  const handleShowAllHistory = () => {
    setCategoryFilter('All');
    setShowAllTriggerVersion((v) => v + 1);
    if (typeof window !== 'undefined' && window.innerWidth < 768) {
      handleSelectMobileSection('history');
    } else {
      const el = document.getElementById('history');
      if (el) {
        el.scrollIntoView({behavior: 'smooth'});
      }
    }
  };

  const handleSelectCategoryFromChart = (category: string) => {
    setCategoryFilter(category);
    if (category !== 'All') {
      if (typeof window !== 'undefined' && window.innerWidth < 768) {
        handleSelectMobileSection('history');
      } else {
        const el = document.getElementById('history');
        if (el) {
          el.scrollIntoView({behavior: 'smooth'});
        }
      }
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-[#0B0F19] text-[#111827] dark:text-[#F1F5F9] transition-colors">
      <Navbar
        isDarkMode={isDarkMode}
        onSetDarkMode={handleSetDarkMode}
        onAddEntry={handleOpenAddModal}
        onOpenProfile={handleOpenProfile}
        onRestoreOverview={handleRestoreOverview}
      />

      <main className="flex-1 pb-20 md:pb-0">
        {/* Profile & SIP Wealth Roadmap: compact top bar on desktop/tablet; opens on mobile via bottom Profile button */}
        <div className={mobileSection === 'profile' ? 'block' : 'hidden md:block'}>
          <ProfileAndSipSection
            profile={state.profile}
            isExpanded={profileExpanded || mobileSection === 'profile'}
            onToggleExpand={handleToggleProfileExpand}
            onUpdateProfile={handleUpdateProfile}
            onOpenProfileModal={() => setProfileModalOpen(true)}
          />
        </div>

        {/* Section 1: Overview (Hero + KPI & Monthly Budget) */}
        <div className={mobileSection === 'overview' ? 'block' : 'hidden md:block'}>
          <HeroOverview
            metrics={metrics}
            goal={state.goal}
            totalEntries={state.transactions.length}
            onAddEntry={handleOpenAddModal}
            onEditGoal={() => setGoalModalOpen(true)}
            onShowAllHistory={handleShowAllHistory}
            onOpenAlerts={handleOpenAlertsManual}
          />

          <KpiAndBudgetStrip
            metrics={metrics}
            monthlyBudget={state.monthlyBudget}
            onUpdateBudget={handleUpdateBudget}
          />
        </div>

        {/* Section 2: Analytics & Charts */}
        <div
          className={
            mobileSection === 'charts' ? 'block pt-2 md:pt-0' : 'hidden md:block'
          }
        >
          <SpendingCharts
            metrics={metrics}
            activeCategoryFilter={categoryFilter}
            onSelectCategoryFilter={handleSelectCategoryFromChart}
          />
        </div>

        {/* Section 3: Dated Savings Goal (Smart Alerts now appear in pop-up style) */}
        <div
          className={
            mobileSection === 'goal' ? 'block pt-2 md:pt-0' : 'hidden md:block'
          }
        >
          <GoalAndAlerts
            goal={state.goal}
            metrics={metrics}
            onEditGoal={() => setGoalModalOpen(true)}
            onOpenAlerts={handleOpenAlertsManual}
          />
        </div>

        {/* Section 4: Savings Milestones & Badges (shown with Goal on mobile, and inline on desktop) */}
        <div
          className={
            mobileSection === 'goal' ? 'block' : 'hidden md:block'
          }
        >
          <MilestonesSection milestones={metrics.milestones} />
        </div>

        {/* Section 5: AI Money Coach */}
        <div
          className={
            mobileSection === 'coach' ? 'block pt-2 md:pt-0' : 'hidden md:block'
          }
        >
          <AiMoneyCoach
            metrics={metrics}
            goal={state.goal}
            monthlyBudget={state.monthlyBudget}
          />
        </div>

        {/* Section 6: Saved History, Search & Filters */}
        <div
          className={
            mobileSection === 'history' ? 'block pt-2 md:pt-0' : 'hidden md:block'
          }
        >
          <TransactionHistory
            transactions={state.transactions}
            categoryFilter={categoryFilter}
            onCategoryFilterChange={setCategoryFilter}
            onAddEntry={handleOpenAddModal}
            onEditEntry={handleOpenEditModal}
            onDeleteEntry={handleDeleteTransaction}
            onResetSampleData={handleResetSampleData}
            onClearAllData={handleClearAllData}
            showAllTriggerVersion={showAllTriggerVersion}
          />
        </div>
      </main>

      <footer className="hidden md:block border-t border-[#EAECEF] dark:border-[#1E293B] bg-[#FAFBFD] dark:bg-[#0F1624] py-6">
        <div className="w-full max-w-[1360px] mx-auto px-3 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#64748B] dark:text-[#94A3B8]">
          <span>Moneywise · Student Pocket Money &amp; Savings Goal Tracker</span>
          <span>Data stored locally in your browser · Fictional sample entries included</span>
        </div>
      </footer>

      <MobileBottomTabBar
        activeSection={mobileSection}
        onSelectSection={handleSelectMobileSection}
      />

      {/* Undo delete banner */}
      {lastDeletedTx && (
        <div className="fixed bottom-18 md:bottom-4 right-4 z-40 rounded-xl bg-[#111827] dark:bg-[#1E293B] dark:border dark:border-[#334155] text-white px-4 py-3 shadow-lg flex items-center gap-3 text-xs sm:text-sm">
          <span>Removed {lastDeletedTx.category} entry.</span>
          <button
            type="button"
            onClick={handleUndoDelete}
            className="font-semibold text-[#A78BFA] hover:underline cursor-pointer"
          >
            Undo
          </button>
          <button
            type="button"
            onClick={() => setLastDeletedTx(null)}
            className="text-white/60 hover:text-white cursor-pointer"
            aria-label="Dismiss notification"
          >
            ×
          </button>
        </div>
      )}

      <SmartAlertsModal
        isOpen={alertsPopupOpen}
        trigger={alertsTrigger}
        metrics={metrics}
        goal={state.goal}
        onClose={() => setAlertsPopupOpen(false)}
        onEditGoal={() => setGoalModalOpen(true)}
      />

      <TransactionModal
        isOpen={txModalOpen}
        editingTransaction={editingTx}
        onClose={() => setTxModalOpen(false)}
        onSave={handleSaveTransaction}
      />

      <GoalModal
        isOpen={goalModalOpen}
        goal={state.goal}
        onClose={() => setGoalModalOpen(false)}
        onSave={handleSaveGoal}
      />

      <ProfileModal
        isOpen={profileModalOpen}
        profile={state.profile}
        onClose={() => setProfileModalOpen(false)}
        onSave={handleUpdateProfile}
      />
    </div>
  );
}
