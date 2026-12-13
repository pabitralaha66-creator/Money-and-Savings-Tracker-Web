import {
  CATEGORY_COLORS,
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  OCCUPATION_ROLES,
  SIP_HORIZONS_YEARS,
  type CategoryStat,
  type MilestoneBadge,
  type MoneywiseState,
  type OccupationRole,
  type RiskPreference,
  type SavingsGoal,
  type SmartAlert,
  type Transaction,
  type TransactionType,
  type UserProfile,
  type WeeklyDayPoint,
} from '../types/moneywise';

const STORAGE_KEY = 'moneywise_student_tracker_v1';

/** Returns today's date in local YYYY-MM-DD format */
export function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Parses a YYYY-MM-DD string strictly into local Year/Month/Day without timezone shift */
export function parseStrictLocalISO(iso: string): {y: number; m: number; d: number} | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const [yStr, mStr, dStr] = iso.split('-');
  const y = Number(yStr);
  const m = Number(mStr);
  const d = Number(dStr);
  if (!Number.isInteger(y) || !Number.isInteger(m) || !Number.isInteger(d)) return null;
  if (m < 1 || m > 12 || d < 1 || d > 31) return null;

  const check = new Date(y, m - 1, d);
  if (check.getFullYear() !== y || check.getMonth() !== m - 1 || check.getDate() !== d) {
    return null;
  }
  return {y, m, d};
}

export function addDaysISO(iso: string, deltaDays: number): string {
  const parsed = parseStrictLocalISO(iso);
  if (!parsed) return iso;
  const dt = new Date(Date.UTC(parsed.y, parsed.m - 1, parsed.d + deltaDays));
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const d = String(dt.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Exact calendar day difference: toISO - fromISO */
export function diffDaysISO(fromISO: string, toISO: string): number {
  const a = parseStrictLocalISO(fromISO);
  const b = parseStrictLocalISO(toISO);
  if (!a || !b) return 0;
  const utcA = Date.UTC(a.y, a.m - 1, a.d);
  const utcB = Date.UTC(b.y, b.m - 1, b.d);
  return Math.round((utcB - utcA) / (1000 * 60 * 60 * 24));
}

export function formatDisplayDate(iso: string): string {
  const parsed = parseStrictLocalISO(iso);
  if (!parsed) return iso;
  const dt = new Date(parsed.y, parsed.m - 1, parsed.d);
  return dt.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatShortWeekday(iso: string): string {
  const parsed = parseStrictLocalISO(iso);
  if (!parsed) return iso;
  const dt = new Date(parsed.y, parsed.m - 1, parsed.d);
  return dt.toLocaleDateString('en-IN', {
    weekday: 'short',
  });
}

export function formatINR(amount: number): string {
  const rounded = Math.round(amount * 100) / 100;
  const hasDecimals = Math.abs(rounded % 1) > 0.001;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(rounded);
}

export interface TransactionFormErrors {
  date?: string;
  category?: string;
  amount?: string;
}

export function validateTransactionInput(input: {
  date: string;
  type: TransactionType;
  category: string;
  amountRaw: string;
}): {valid: true; amount: number} | {valid: false; errors: TransactionFormErrors} {
  const errors: TransactionFormErrors = {};
  const today = getTodayISO();

  if (!input.date.trim()) {
    errors.date = 'Please choose a transaction date.';
  } else {
    const parsed = parseStrictLocalISO(input.date.trim());
    if (!parsed) {
      errors.date = 'That calendar date does not exist.';
    } else if (parsed.y < 2000) {
      errors.date = 'Please enter a date from year 2000 onward.';
    } else if (diffDaysISO(today, input.date.trim()) > 0) {
      errors.date = 'Transaction date cannot be in the future.';
    }
  }

  const allowedCategories: readonly string[] =
    input.type === 'in' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
  if (!input.category.trim() || !allowedCategories.includes(input.category.trim())) {
    errors.category = 'Please choose a valid category.';
  }

  const trimmedAmt = input.amountRaw.trim();
  const parsedAmt = Number(trimmedAmt);
  if (!trimmedAmt) {
    errors.amount = 'Please enter an amount in ₹.';
  } else if (!Number.isFinite(parsedAmt) || Number.isNaN(parsedAmt)) {
    errors.amount = 'Enter a valid numeric amount.';
  } else if (parsedAmt <= 0) {
    errors.amount = 'Amount must be greater than ₹0.';
  } else if (parsedAmt > 10000000) {
    errors.amount = 'Amount cannot exceed ₹1,00,00,000.';
  }

  if (Object.keys(errors).length > 0) {
    return {valid: false, errors};
  }

  return {valid: true, amount: Math.round(parsedAmt * 100) / 100};
}

export interface GoalFormErrors {
  name?: string;
  targetAmount?: string;
  targetDate?: string;
}

export function validateGoalInput(input: {
  name: string;
  targetAmountRaw: string;
  targetDate: string;
}): {valid: true; goal: SavingsGoal} | {valid: false; errors: GoalFormErrors} {
  const errors: GoalFormErrors = {};
  const name = input.name.trim();
  if (!name) {
    errors.name = 'Give your savings goal a name (e.g., Headphones).';
  } else if (name.length > 60) {
    errors.name = 'Goal name must be 60 characters or fewer.';
  }

  const amt = Number(input.targetAmountRaw.trim());
  if (!input.targetAmountRaw.trim() || !Number.isFinite(amt) || amt <= 0) {
    errors.targetAmount = 'Target amount must be greater than ₹0.';
  } else if (amt > 10000000) {
    errors.targetAmount = 'Target amount cannot exceed ₹1,00,00,000.';
  }

  if (!input.targetDate.trim()) {
    errors.targetDate = 'Please select a target date.';
  } else {
    const parsed = parseStrictLocalISO(input.targetDate.trim());
    if (!parsed || parsed.y < 2000 || parsed.y > 2100) {
      errors.targetDate = 'Please enter a valid target date.';
    }
  }

  if (Object.keys(errors).length > 0) {
    return {valid: false, errors};
  }

  return {
    valid: true,
    goal: {
      name,
      targetAmount: Math.round(amt * 100) / 100,
      targetDate: input.targetDate.trim(),
    },
  };
}

/** Fictional sample dataset inspired by Kabir saving ₹2,000 for Headphones */
export function createSampleState(): MoneywiseState {
  const today = getTodayISO();
  const targetDate = addDaysISO(today, 20);

  const sampleTransactions: Transaction[] = [
    {
      id: 'sample-1',
      date: addDaysISO(today, -11),
      type: 'in',
      category: 'Pocket Money',
      amount: 1000,
      note: 'Monthly pocket money from parents',
      createdAt: Date.now() - 11 * 86400000,
    },
    {
      id: 'sample-2',
      date: addDaysISO(today, -9),
      type: 'out',
      category: 'Books',
      amount: 150,
      note: 'Lab notebook & graph sheets',
      createdAt: Date.now() - 9 * 86400000,
    },
    {
      id: 'sample-3',
      date: addDaysISO(today, -6),
      type: 'out',
      category: 'Food and Snacks',
      amount: 120,
      note: 'College canteen lunch & lemon soda',
      createdAt: Date.now() - 6 * 86400000,
    },
    {
      id: 'sample-4',
      date: addDaysISO(today, -5),
      type: 'out',
      category: 'Travel',
      amount: 90,
      note: 'Metro card recharge',
      createdAt: Date.now() - 5 * 86400000,
    },
    {
      id: 'sample-5',
      date: addDaysISO(today, -4),
      type: 'in',
      category: 'Gift / Reward',
      amount: 500,
      note: 'Quiz competition prize',
      createdAt: Date.now() - 4 * 86400000,
    },
    {
      id: 'sample-6',
      date: addDaysISO(today, -3),
      type: 'out',
      category: 'Entertainment',
      amount: 90,
      note: 'Weekend movie ticket share',
      createdAt: Date.now() - 3 * 86400000,
    },
    {
      id: 'sample-7',
      date: addDaysISO(today, -2),
      type: 'out',
      category: 'Food and Snacks',
      amount: 150,
      note: 'Evening momos & cold coffee with friends',
      createdAt: Date.now() - 2 * 86400000,
    },
  ];

  // Note: totalReceived = 1500, totalSpent = 600, currentBalance = 900.
  // Goal = 2000 in 20 days -> remaining = 1100 -> 1100/20 = ₹55/day.
  // Food and Snacks = 270 / 600 = 45% of spending.
  // Last 2 days (today & yesterday) have ₹0 spent -> 2-day no-spend streak!
  return {
    transactions: sampleTransactions,
    goal: {
      name: 'Headphones',
      targetAmount: 2000,
      targetDate,
    },
    monthlyBudget: 1500,
    profile: createDefaultProfile(),
  };
}

export function createDefaultProfile(): UserProfile {
  return {
    name: 'Kabir',
    occupation: 'Student',
    hobbies: ['Tech & Gadgets', 'Books & Learning'],
    monthlySip: 500,
    riskPreference: 'balanced',
    selectedHorizonYears: 20,
  };
}

export function loadMoneywiseState(): MoneywiseState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = createSampleState();
      saveMoneywiseState(initial);
      return initial;
    }
    const parsed = JSON.parse(raw) as Partial<MoneywiseState>;
    if (!parsed || !Array.isArray(parsed.transactions) || !parsed.goal) {
      const initial = createSampleState();
      saveMoneywiseState(initial);
      return initial;
    }

    const sanitizedTransactions = parsed.transactions
      .filter(
        (tx): tx is Transaction =>
          Boolean(tx) &&
          typeof tx.id === 'string' &&
          typeof tx.date === 'string' &&
          (tx.type === 'in' || tx.type === 'out') &&
          typeof tx.category === 'string' &&
          typeof tx.amount === 'number' &&
          tx.amount > 0,
      )
      .map((tx) => ({
        ...tx,
        note: typeof tx.note === 'string' ? tx.note : '',
        createdAt: typeof tx.createdAt === 'number' ? tx.createdAt : 0,
      }));

    const defaultProfile = createDefaultProfile();
    const rawProfile = parsed.profile as Partial<UserProfile> | undefined;
    const validOccupation =
      rawProfile?.occupation && OCCUPATION_ROLES.includes(rawProfile.occupation)
        ? rawProfile.occupation
        : defaultProfile.occupation;
    const validRisk: RiskPreference =
      rawProfile?.riskPreference === 'conservative' ||
      rawProfile?.riskPreference === 'balanced' ||
      rawProfile?.riskPreference === 'growth'
        ? rawProfile.riskPreference
        : defaultProfile.riskPreference;

    return {
      transactions: sanitizedTransactions,
      goal: {
        name: typeof parsed.goal.name === 'string' && parsed.goal.name.trim() ? parsed.goal.name : 'Savings Goal',
        targetAmount:
          typeof parsed.goal.targetAmount === 'number' && parsed.goal.targetAmount > 0
            ? parsed.goal.targetAmount
            : 2000,
        targetDate:
          typeof parsed.goal.targetDate === 'string' && parseStrictLocalISO(parsed.goal.targetDate)
            ? parsed.goal.targetDate
            : addDaysISO(getTodayISO(), 20),
      },
      monthlyBudget:
        typeof parsed.monthlyBudget === 'number' && parsed.monthlyBudget > 0
          ? parsed.monthlyBudget
          : 1500,
      profile: {
        name:
          typeof rawProfile?.name === 'string' && rawProfile.name.trim()
            ? rawProfile.name.trim().slice(0, 40)
            : defaultProfile.name,
        occupation: validOccupation,
        hobbies: Array.isArray(rawProfile?.hobbies)
          ? rawProfile.hobbies.filter((h): h is string => typeof h === 'string').slice(0, 8)
          : defaultProfile.hobbies,
        monthlySip:
          typeof rawProfile?.monthlySip === 'number' && rawProfile.monthlySip >= 100
            ? rawProfile.monthlySip
            : defaultProfile.monthlySip,
        riskPreference: validRisk,
        selectedHorizonYears:
          typeof rawProfile?.selectedHorizonYears === 'number' &&
          (SIP_HORIZONS_YEARS as readonly number[]).includes(rawProfile.selectedHorizonYears)
            ? rawProfile.selectedHorizonYears
            : defaultProfile.selectedHorizonYears,
      },
    };
  } catch {
    return createSampleState();
  }
}

export function saveMoneywiseState(state: MoneywiseState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function sortTransactionsNewestFirst(transactions: Transaction[]): Transaction[] {
  return [...transactions].sort((a, b) => {
    if (a.date !== b.date) return a.date < b.date ? 1 : -1;
    return (b.createdAt || 0) - (a.createdAt || 0);
  });
}

export interface DashboardMetrics {
  totalReceived: number;
  totalSpent: number;
  currentBalance: number;
  monthlySpent: number;
  monthlyBudgetUsedPercent: number;
  thisWeekStart: string;
  thisWeekSpent: number;
  thisWeekReceived: number;
  thisWeekCount: number;
  weeklySeries: WeeklyDayPoint[];
  categoryBreakdown: CategoryStat[];
  goalProgressPercent: number;
  amountStillNeeded: number;
  daysRemaining: number;
  dailySaveNeeded: number | null;
  noSpendStreak: number;
  longestNoSpendStreak: number;
  spentToday: number;
  smartAlerts: SmartAlert[];
  milestones: MilestoneBadge[];
}

export function computeDashboardMetrics(state: MoneywiseState): DashboardMetrics {
  const today = getTodayISO();
  const currentMonthPrefix = today.slice(0, 7);
  const thisWeekStart = addDaysISO(today, -6); // Last 7 days: today + 6 days before

  let totalReceived = 0;
  let totalSpent = 0;
  let monthlySpent = 0;
  let thisWeekSpent = 0;
  let thisWeekReceived = 0;
  let thisWeekCount = 0;
  let spentToday = 0;

  const expenseByCategory = new Map<string, {amount: number; count: number}>();
  const spentByDate = new Map<string, number>();
  const receivedByDate = new Map<string, number>();

  let earliestDate: string | null = null;
  let latestDate: string | null = null;

  for (const tx of state.transactions) {
    if (!earliestDate || tx.date < earliestDate) earliestDate = tx.date;
    if (!latestDate || tx.date > latestDate) latestDate = tx.date;

    if (tx.type === 'in') {
      totalReceived += tx.amount;
      receivedByDate.set(tx.date, (receivedByDate.get(tx.date) || 0) + tx.amount);
      if (tx.date >= thisWeekStart && tx.date <= today) {
        thisWeekReceived += tx.amount;
        thisWeekCount += 1;
      }
    } else {
      totalSpent += tx.amount;
      spentByDate.set(tx.date, (spentByDate.get(tx.date) || 0) + tx.amount);
      const prev = expenseByCategory.get(tx.category) || {amount: 0, count: 0};
      expenseByCategory.set(tx.category, {
        amount: prev.amount + tx.amount,
        count: prev.count + 1,
      });

      if (tx.date.startsWith(currentMonthPrefix)) {
        monthlySpent += tx.amount;
      }
      if (tx.date >= thisWeekStart && tx.date <= today) {
        thisWeekSpent += tx.amount;
        thisWeekCount += 1;
      }
      if (tx.date === today) {
        spentToday += tx.amount;
      }
    }
  }

  const currentBalance = Math.round((totalReceived - totalSpent) * 100) / 100;

  // Weekly 7-day series
  const weeklySeries: WeeklyDayPoint[] = [];
  for (let offset = -6; offset <= 0; offset += 1) {
    const d = addDaysISO(today, offset);
    weeklySeries.push({
      date: d,
      shortLabel: offset === 0 ? 'Today' : formatShortWeekday(d),
      received: receivedByDate.get(d) || 0,
      spent: spentByDate.get(d) || 0,
    });
  }

  // Category breakdown sorted descending
  const categoryBreakdown: CategoryStat[] = Array.from(expenseByCategory.entries())
    .map(([category, info]) => ({
      category,
      amount: Math.round(info.amount * 100) / 100,
      sharePercent: totalSpent > 0 ? Math.round((info.amount / totalSpent) * 100) : 0,
      color: CATEGORY_COLORS[category] || '#64748B',
      count: info.count,
    }))
    .sort((a, b) => b.amount - a.amount);

  // Goal math
  const effectiveSaved = Math.max(0, currentBalance);
  const goalProgressPercent =
    state.goal.targetAmount > 0
      ? Math.min(100, Math.round((effectiveSaved / state.goal.targetAmount) * 100))
      : 0;
  const amountStillNeeded = Math.max(
    0,
    Math.round((state.goal.targetAmount - currentBalance) * 100) / 100,
  );
  const daysRemaining = diffDaysISO(today, state.goal.targetDate);
  const dailySaveNeeded =
    amountStillNeeded > 0 && daysRemaining > 0
      ? Math.ceil(amountStillNeeded / daysRemaining)
      : null;

  // Monthly budget
  const monthlyBudgetUsedPercent =
    state.monthlyBudget > 0 ? Math.round((monthlySpent / state.monthlyBudget) * 100) : 0;

  // No-spend streak (consecutive days ending today with ₹0 spent, bounded by earliest logged transaction)
  let noSpendStreak = 0;
  let longestNoSpendStreak = 0;
  if (earliestDate && earliestDate <= today) {
    const totalSpanDays = Math.min(365, diffDaysISO(earliestDate, today) + 1);
    let currentRun = 0;
    for (let i = 0; i < totalSpanDays; i += 1) {
      const d = addDaysISO(earliestDate, i);
      if ((spentByDate.get(d) || 0) === 0) {
        currentRun += 1;
        if (currentRun > longestNoSpendStreak) longestNoSpendStreak = currentRun;
      } else {
        currentRun = 0;
      }
    }
    noSpendStreak = currentRun;
  }

  // Smart Alerts (at least 2 dynamic alerts, always using dates and live category shares)
  const smartAlerts: SmartAlert[] = [];

  // 1. Dated Goal Alert
  if (amountStillNeeded <= 0) {
    smartAlerts.push({
      id: 'alert-goal-reached',
      kind: 'goal',
      severity: 'success',
      title: 'Savings Goal Reached',
      message: `Your balance of ${formatINR(currentBalance)} covers your ${formatINR(state.goal.targetAmount)} ${state.goal.name} target.`,
    });
  } else if (daysRemaining > 0 && dailySaveNeeded !== null) {
    smartAlerts.push({
      id: 'alert-goal-daily',
      kind: 'goal',
      severity: 'info',
      title: 'Daily Savings Target',
      message: `Save ${formatINR(dailySaveNeeded)} a day to reach your ${state.goal.name} goal in ${daysRemaining} ${daysRemaining === 1 ? 'day' : 'days'}.`,
    });
  } else if (daysRemaining === 0) {
    smartAlerts.push({
      id: 'alert-goal-today',
      kind: 'goal',
      severity: 'warning',
      title: 'Goal Deadline Is Today',
      message: `Today is the target date for ${state.goal.name}. You still need ${formatINR(amountStillNeeded)} to reach ${formatINR(state.goal.targetAmount)}.`,
    });
  } else {
    smartAlerts.push({
      id: 'alert-goal-overdue',
      kind: 'goal',
      severity: 'warning',
      title: 'Goal Target Date Passed',
      message: `Your target date for ${state.goal.name} was ${Math.abs(daysRemaining)} ${Math.abs(daysRemaining) === 1 ? 'day' : 'days'} ago. You still need ${formatINR(amountStillNeeded)} — update your target date for a fresh daily plan.`,
    });
  }

  // 2. Top Category Share Alert
  if (categoryBreakdown.length > 0 && totalSpent > 0) {
    const top = categoryBreakdown[0];
    smartAlerts.push({
      id: 'alert-category-share',
      kind: 'category',
      severity: top.sharePercent >= 50 ? 'warning' : 'info',
      title: 'Top Spending Category',
      message: `${top.category} ${top.sharePercent === 1 ? 'is' : 'are'} ${top.sharePercent}% of your spending (${formatINR(top.amount)} of ${formatINR(totalSpent)}).`,
    });
  } else {
    smartAlerts.push({
      id: 'alert-category-empty',
      kind: 'category',
      severity: 'info',
      title: 'Category Insights Ready',
      message: 'Log your first expense to see which category takes the largest share of your pocket money.',
    });
  }

  // 3. Monthly Budget or Inactivity Date Alert
  if (state.monthlyBudget > 0 && monthlySpent > state.monthlyBudget) {
    smartAlerts.push({
      id: 'alert-budget-over',
      kind: 'budget',
      severity: 'warning',
      title: 'Monthly Budget Exceeded',
      message: `You have spent ${formatINR(monthlySpent)} this month, which is ${formatINR(monthlySpent - state.monthlyBudget)} over your ${formatINR(state.monthlyBudget)} budget.`,
    });
  } else if (state.monthlyBudget > 0 && monthlyBudgetUsedPercent >= 80) {
    smartAlerts.push({
      id: 'alert-budget-near',
      kind: 'budget',
      severity: 'warning',
      title: 'Approaching Monthly Budget',
      message: `You have used ${monthlyBudgetUsedPercent}% of your ${formatINR(state.monthlyBudget)} monthly budget (${formatINR(state.monthlyBudget - monthlySpent)} left).`,
    });
  } else if (latestDate && diffDaysISO(latestDate, today) >= 4) {
    const daysInactive = diffDaysISO(latestDate, today);
    smartAlerts.push({
      id: 'alert-inactive',
      kind: 'activity',
      severity: 'info',
      title: 'Check-In Reminder',
      message: `No entries logged in the last ${daysInactive} days. Recording daily snacks and travel keeps your balance accurate.`,
    });
  } else {
    smartAlerts.push({
      id: 'alert-weekly-pace',
      kind: 'activity',
      severity: noSpendStreak >= 2 ? 'success' : 'info',
      title: 'This Week Summary',
      message:
        noSpendStreak >= 2
          ? `You are on a ${noSpendStreak}-day no-spend streak and spent ${formatINR(thisWeekSpent)} over the last 7 days.`
          : `In the last 7 days, you received ${formatINR(thisWeekReceived)} and spent ${formatINR(thisWeekSpent)}.`,
    });
  }

  // Milestones & Badges
  const milestones: MilestoneBadge[] = [
    {
      id: 'badge-first-entry',
      title: 'First Step Logged',
      description: 'Record your very first income or expense entry.',
      unlocked: state.transactions.length >= 1,
      progressLabel: `${Math.min(1, state.transactions.length)} / 1 entry`,
    },
    {
      id: 'badge-steady-tracker',
      title: 'Consistent Tracker',
      description: 'Log at least 5 transactions to build clear spending habits.',
      unlocked: state.transactions.length >= 5,
      progressLabel: `${Math.min(5, state.transactions.length)} / 5 entries`,
    },
    {
      id: 'badge-streak-3',
      title: '3-Day No-Spend Streak',
      description: 'Go 3 consecutive days without spending any pocket money.',
      unlocked: longestNoSpendStreak >= 3,
      progressLabel: `Best: ${Math.min(3, longestNoSpendStreak)} / 3 days`,
    },
    {
      id: 'badge-streak-7',
      title: 'Weekly Discipline',
      description: 'Reach a 7-day no-spend streak.',
      unlocked: longestNoSpendStreak >= 7,
      progressLabel: `Best: ${Math.min(7, longestNoSpendStreak)} / 7 days`,
    },
    {
      id: 'badge-budget-keeper',
      title: 'Budget Keeper',
      description: 'Keep this month’s spending strictly under your monthly budget.',
      unlocked: state.monthlyBudget > 0 && monthlySpent > 0 && monthlySpent <= state.monthlyBudget,
      progressLabel: `${formatINR(monthlySpent)} / ${formatINR(state.monthlyBudget)}`,
    },
    {
      id: 'badge-goal-50',
      title: 'Halfway to Goal',
      description: 'Save at least 50% of your current savings target.',
      unlocked: goalProgressPercent >= 50,
      progressLabel: `${goalProgressPercent}% / 50%`,
    },
    {
      id: 'badge-goal-100',
      title: 'Goal Achiever',
      description: 'Reach 100% of your dated savings goal.',
      unlocked: goalProgressPercent >= 100,
      progressLabel: `${goalProgressPercent}% / 100%`,
    },
  ];

  return {
    totalReceived,
    totalSpent,
    currentBalance,
    monthlySpent,
    monthlyBudgetUsedPercent,
    thisWeekStart,
    thisWeekSpent,
    thisWeekReceived,
    thisWeekCount,
    weeklySeries,
    categoryBreakdown,
    goalProgressPercent,
    amountStillNeeded,
    daysRemaining,
    dailySaveNeeded,
    noSpendStreak,
    longestNoSpendStreak,
    spentToday,
    smartAlerts,
    milestones,
  };
}

export interface SipProjection {
  years: number;
  annualRatePercent: number;
  monthlySip: number;
  totalInvested: number;
  estimatedReturns: number;
  futureValue: number;
  wealthMultiplier: number;
}

export function getRiskAnnualRate(risk: RiskPreference): number {
  switch (risk) {
    case 'conservative':
      return 8;
    case 'balanced':
      return 11;
    case 'growth':
      return 13;
    default:
      return 11;
  }
}

export function calculateSipProjection(
  monthlySip: number,
  years: number,
  annualRatePercent: number,
): SipProjection {
  const safeMonthly = Math.max(100, monthlySip);
  const months = years * 12;
  const r = annualRatePercent / 12 / 100;
  const totalInvested = Math.round(safeMonthly * months);

  const rawFV =
    r > 0
      ? safeMonthly * ((Math.pow(1 + r, months) - 1) / r) * (1 + r)
      : totalInvested;
  const futureValue = Math.round(rawFV);
  const estimatedReturns = Math.max(0, futureValue - totalInvested);
  const wealthMultiplier =
    totalInvested > 0 ? Math.round((futureValue / totalInvested) * 10) / 10 : 1;

  return {
    years,
    annualRatePercent,
    monthlySip: safeMonthly,
    totalInvested,
    estimatedReturns,
    futureValue,
    wealthMultiplier,
  };
}

export function formatCompactINR(amount: number): string {
  if (amount >= 10000000) {
    return `₹${(amount / 10000000).toFixed(2)} Cr`;
  }
  if (amount >= 100000) {
    return `₹${(amount / 100000).toFixed(2)} L`;
  }
  return formatINR(amount);
}

export interface SipPlanIdea {
  title: string;
  allocation: string;
  horizonFocus: string;
  rationale: string;
  suggestedMonthlyINR: number;
}

export function getSipRecommendations(
  occupation: OccupationRole,
  hobbies: string[],
  monthlySip: number,
  horizonYears: number,
): SipPlanIdea[] {
  const hobbyNote =
    hobbies.length > 0
      ? ` Keeps room for your ${hobbies[0]} interest without touching investments.`
      : '';

  switch (occupation) {
    case 'Student':
      return [
        {
          title: 'Starter Nifty 50 Index Micro-SIP',
          allocation: '70% Equity Index · 30% Liquid Buffer',
          horizonFocus: horizonYears >= 20 ? 'Long-term wealth (20y–60y)' : 'Post-college corpus (5y–10y)',
          rationale: `Start small with ${formatINR(Math.round(monthlySip * 0.7))}/mo from pocket money so compounding works across decades.${hobbyNote}`,
          suggestedMonthlyINR: Math.max(100, Math.round(monthlySip * 0.7)),
        },
        {
          title: 'Emergency & Goal Liquid Bucket',
          allocation: '100% Liquid Fund / Recurring Deposit',
          horizonFocus: 'Short-term stability (1y–5y)',
          rationale: `Keep ${formatINR(Math.max(100, Math.round(monthlySip * 0.3)))}/mo safe for college books, exam fees, or sudden gadget repairs.`,
          suggestedMonthlyINR: Math.max(100, Math.round(monthlySip * 0.3)),
        },
      ];
    case 'Job':
      return [
        {
          title: 'Core Index + Flexi-Cap Salary SIP',
          allocation: '65% Large-Cap Index · 35% Flexi-Cap',
          horizonFocus: horizonYears >= 20 ? 'Retirement & freedom (20y–60y)' : 'Milestone corpus (5y–10y)',
          rationale: `Automate ${formatINR(Math.round(monthlySip * 0.75))}/mo right on payday before discretionary spending.${hobbyNote}`,
          suggestedMonthlyINR: Math.max(500, Math.round(monthlySip * 0.75)),
        },
        {
          title: 'Tax-Saver ELSS / Debt Cushion',
          allocation: 'ELSS Equity or Short-Duration Debt',
          horizonFocus: '3y–10y Tax & Stability',
          rationale: `Channel ${formatINR(Math.max(500, Math.round(monthlySip * 0.25)))}/mo toward tax efficiency and 6-month salary backup.`,
          suggestedMonthlyINR: Math.max(500, Math.round(monthlySip * 0.25)),
        },
      ];
    case 'Profession':
      return [
        {
          title: 'Variable-Income Step-Up SIP',
          allocation: '60% Nifty 500 · 40% Balanced Advantage',
          horizonFocus: `${horizonYears}y compounding foundation`,
          rationale: `Lock a comfortable baseline of ${formatINR(Math.round(monthlySip * 0.65))}/mo and top up during high-billing months.${hobbyNote}`,
          suggestedMonthlyINR: Math.max(500, Math.round(monthlySip * 0.65)),
        },
        {
          title: 'Client-Gap Liquid Reserve',
          allocation: '100% Liquid / Arbitrage Fund',
          horizonFocus: 'Cashflow smoothing (1y–5y)',
          rationale: `Park ${formatINR(Math.max(500, Math.round(monthlySip * 0.35)))}/mo to cover irregular freelance or consulting invoice cycles.`,
          suggestedMonthlyINR: Math.max(500, Math.round(monthlySip * 0.35)),
        },
      ];
    case 'Business':
      return [
        {
          title: 'Personal Wealth Diversifier SIP',
          allocation: '55% Index Equity · 45% Multi-Asset',
          horizonFocus: `${horizonYears}y Ring-Fenced Wealth`,
          rationale: `Separate personal wealth from business working capital by moving ${formatINR(Math.round(monthlySip * 0.6))}/mo into diversified market funds.${hobbyNote}`,
          suggestedMonthlyINR: Math.max(500, Math.round(monthlySip * 0.6)),
        },
        {
          title: 'Ultra-Short Treasury / Liquid Reserve',
          allocation: '100% Liquid Debt Reserve',
          horizonFocus: 'Working capital safety (1y–5y)',
          rationale: `Keep ${formatINR(Math.max(500, Math.round(monthlySip * 0.4)))}/mo accessible so business cash crunches never break your long-term SIP.`,
          suggestedMonthlyINR: Math.max(500, Math.round(monthlySip * 0.4)),
        },
      ];
    default:
      return [
        {
          title: 'Balanced Multi-Asset Starter SIP',
          allocation: '50% Equity Index · 30% Debt · 20% Gold ETF',
          horizonFocus: `${horizonYears}y steady growth`,
          rationale: `A simple all-weather mix for ${formatINR(Math.round(monthlySip * 0.7))}/mo that balances steady growth with lower volatility.${hobbyNote}`,
          suggestedMonthlyINR: Math.max(100, Math.round(monthlySip * 0.7)),
        },
        {
          title: 'Hobby & Opportunity Fund',
          allocation: '100% Liquid / Short-Term RD',
          horizonFocus: 'Flexible 1y–5y goals',
          rationale: `Set aside ${formatINR(Math.max(100, Math.round(monthlySip * 0.3)))}/mo to fund courses, equipment, or personal projects debt-free.`,
          suggestedMonthlyINR: Math.max(100, Math.round(monthlySip * 0.3)),
        },
      ];
  }
}

