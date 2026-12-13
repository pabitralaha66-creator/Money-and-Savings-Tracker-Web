export type TransactionType = 'in' | 'out';

export const INCOME_CATEGORIES = [
  'Pocket Money',
  'Allowance',
  'Gift / Reward',
  'Part-time / Freelance',
  'Other',
] as const;

export const EXPENSE_CATEGORIES = [
  'Food and Snacks',
  'Travel',
  'Books',
  'Entertainment',
  'Supplies',
  'Other',
] as const;

export const ALL_CATEGORIES = Array.from(
  new Set([...INCOME_CATEGORIES, ...EXPENSE_CATEGORIES]),
);

export const CATEGORY_COLORS: Record<string, string> = {
  'Food and Snacks': '#6D4AFF',
  Travel: '#0EA5E9',
  Books: '#10B981',
  Entertainment: '#F59E0B',
  Supplies: '#EC4899',
  'Pocket Money': '#6D4AFF',
  Allowance: '#10B981',
  'Gift / Reward': '#F59E0B',
  'Part-time / Freelance': '#0EA5E9',
  Other: '#64748B',
};

export interface Transaction {
  id: string;
  date: string; // YYYY-MM-DD
  type: TransactionType;
  category: string;
  amount: number; // strictly positive INR
  note: string;
  createdAt: number;
}

export interface SavingsGoal {
  name: string;
  targetAmount: number;
  targetDate: string; // YYYY-MM-DD
}

export interface MoneywiseState {
  transactions: Transaction[];
  goal: SavingsGoal;
  monthlyBudget: number;
  profile: UserProfile;
}

export interface CategoryStat {
  category: string;
  amount: number;
  sharePercent: number;
  color: string;
  count: number;
}

export interface SmartAlert {
  id: string;
  kind: 'goal' | 'category' | 'budget' | 'activity';
  severity: 'info' | 'warning' | 'success';
  title: string;
  message: string;
}

export interface MilestoneBadge {
  id: string;
  title: string;
  description: string;
  unlocked: boolean;
  progressLabel: string;
}

export interface WeeklyDayPoint {
  date: string;
  shortLabel: string;
  received: number;
  spent: number;
}

export interface CoachAdvice {
  headline: string;
  practicalSteps: Array<{
    title: string;
    detail: string;
    impactINR: string;
  }>;
  goalForecast: string;
}

export type OccupationRole =
  | 'Student'
  | 'Job'
  | 'Profession'
  | 'Business'
  | 'Other';

export const OCCUPATION_ROLES: OccupationRole[] = [
  'Student',
  'Job',
  'Profession',
  'Business',
  'Other',
];

export const HOBBY_OPTIONS = [
  'Tech & Gadgets',
  'Books & Learning',
  'Food & Coffee',
  'Travel',
  'Fitness & Sports',
  'Music & Art',
  'Gaming',
  'Photography',
] as const;

export const SIP_HORIZONS_YEARS = [5, 10, 20, 30, 40, 50, 60] as const;

export type RiskPreference = 'conservative' | 'balanced' | 'growth';

export interface UserProfile {
  name: string;
  occupation: OccupationRole;
  hobbies: string[];
  monthlySip: number;
  riskPreference: RiskPreference;
  selectedHorizonYears: number;
}
