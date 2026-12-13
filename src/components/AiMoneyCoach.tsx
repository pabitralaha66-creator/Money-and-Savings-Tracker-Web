import {ArrowRight, Compass} from 'lucide-react';
import {useState} from 'react';
import {type CoachAdvice, type SavingsGoal} from '../types/moneywise';
import {type DashboardMetrics, formatINR} from '../utils/finance';

interface AiMoneyCoachProps {
  metrics: DashboardMetrics;
  goal: SavingsGoal;
  monthlyBudget: number;
}

function buildLocalRuleBasedPlan(
  metrics: DashboardMetrics,
  goal: SavingsGoal,
  monthlyBudget: number,
  userQuestion: string,
): CoachAdvice {
  const topCat = metrics.categoryBreakdown[0];
  const secondCat = metrics.categoryBreakdown[1];

  const headline =
    metrics.amountStillNeeded === 0
      ? `You already have ${formatINR(metrics.currentBalance)} saved, which covers your ${formatINR(goal.targetAmount)} ${goal.name} goal.`
      : metrics.dailySaveNeeded !== null
        ? `You have ${formatINR(Math.max(0, metrics.currentBalance))} toward ${goal.name} and need ${formatINR(metrics.dailySaveNeeded)} per day over the next ${metrics.daysRemaining} days.`
        : `You need ${formatINR(metrics.amountStillNeeded)} more to reach your ${formatINR(goal.targetAmount)} ${goal.name} target.`;

  const steps: CoachAdvice['practicalSteps'] = [];

  if (topCat) {
    const trimAmount = Math.max(20, Math.round(topCat.amount * 0.25));
    steps.push({
      title: `Trim ${topCat.category} by 25%`,
      detail: `${topCat.category} accounts for ${topCat.sharePercent}% of your spending (${formatINR(topCat.amount)}). Cutting a couple of impulse purchases in this category frees cash directly for ${goal.name}.`,
      impactINR: `Saves ~${formatINR(trimAmount)}`,
    });
  } else {
    steps.push({
      title: 'Log daily pocket money & expenses',
      detail: `Record every snack, bus/metro ride, and pocket money entry for 7 days so Moneywise can pinpoint where your rupees leak.`,
      impactINR: 'Builds full visibility',
    });
  }

  if (metrics.dailySaveNeeded !== null) {
    const weeklyTarget = metrics.dailySaveNeeded * 7;
    steps.push({
      title: `Set aside ${formatINR(metrics.dailySaveNeeded)} daily`,
      detail: `Transfer or set aside ${formatINR(metrics.dailySaveNeeded)} each day (${formatINR(weeklyTarget)}/week) before spending on ${secondCat ? secondCat.category : 'discretionary items'}.`,
      impactINR: `+${formatINR(weeklyTarget)}/week toward goal`,
    });
  } else {
    steps.push({
      title: 'Refresh your goal target date',
      detail: `Update your target date for ${goal.name} so Moneywise can calculate an achievable daily savings amount for you.`,
      impactINR: `${formatINR(metrics.amountStillNeeded)} remaining`,
    });
  }

  if (metrics.monthlySpent > monthlyBudget) {
    steps.push({
      title: 'Pause non-essential spends this month',
      detail: `You are ${formatINR(metrics.monthlySpent - monthlyBudget)} over your ${formatINR(monthlyBudget)} monthly budget. Aim for 3 consecutive no-spend days to reset.`,
      impactINR: 'Protects monthly budget',
    });
  } else {
    const remainingBudget = Math.max(0, monthlyBudget - metrics.monthlySpent);
    steps.push({
      title: `Protect your ${metrics.noSpendStreak}-day no-spend streak`,
      detail: `You still have ${formatINR(remainingBudget)} left in your ${formatINR(monthlyBudget)} monthly budget. Carrying water and homemade snacks on weekdays keeps your streak alive.`,
      impactINR: `${formatINR(remainingBudget)} budget headroom`,
    });
  }

  const qNote = userQuestion.trim()
    ? ` Regarding "${userQuestion.trim()}": focus first on your top expense (${topCat ? topCat.category : 'daily snacks'}) and automate your daily ${metrics.dailySaveNeeded ? formatINR(metrics.dailySaveNeeded) : ''} set-aside.`
    : '';

  const goalForecast =
    metrics.amountStillNeeded === 0
      ? `Your current balance already meets your ${goal.name} target.${qNote}`
      : metrics.daysRemaining > 0
        ? `At ${formatINR(metrics.dailySaveNeeded || 0)}/day, you will hit ${formatINR(goal.targetAmount)} in ${metrics.daysRemaining} days.${qNote}`
        : `Update your target date to calculate a fresh daily pace for ${goal.name}.${qNote}`;

  return {
    headline,
    practicalSteps: steps,
    goalForecast,
  };
}

export function AiMoneyCoach({
  metrics,
  goal,
  monthlyBudget,
}: AiMoneyCoachProps) {
  const [question, setQuestion] = useState('');
  const [advice, setAdvice] = useState<CoachAdvice | null>(null);

  const handleUseLocalPlan = () => {
    setAdvice(buildLocalRuleBasedPlan(metrics, goal, monthlyBudget, question));
  };

  return (
    <section id="ai-coach" className="pb-8 md:pb-12">
      <div className="w-full max-w-[1360px] mx-auto px-2.5 sm:px-6 lg:px-8">
        <div className="rounded-2xl bg-gradient-to-br from-[#F7F6FE] via-white to-[#F2F4FD] dark:from-[#161930] dark:via-[#131A2A] dark:to-[#111726] border border-[#E2E5F3] dark:border-[#242F47] p-4 sm:p-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="max-w-2xl">
              <div className="flex items-center gap-2.5 text-xs font-semibold text-[#5B43D6] dark:text-[#A78BFA]">
                <Compass className="w-4 h-4" aria-hidden="true" />
                <span>Personalized Student Mentor</span>
              </div>
              <h2 className="mt-1.5 font-display font-bold text-2xl text-[#111827] dark:text-[#F8FAFC] tracking-tight">
                AI Money Coach
              </h2>
              <p className="mt-1.5 text-sm text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
                Uses your actual recorded income, expense categories, monthly budget, no-spend
                streak, and {goal.name} target date to suggest practical next steps.{' '}
                <span className="font-medium text-[#111827] dark:text-[#F8FAFC]">
                  Works right in your browser with no API key needed.
                </span>
              </p>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleUseLocalPlan();
              }}
              className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full lg:w-auto"
            >
              <label htmlFor="coach-question" className="sr-only">
                Optional question for Money Coach
              </label>
              <input
                id="coach-question"
                type="text"
                maxLength={140}
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="Ask e.g. How can I cut snack costs?"
                className="w-full sm:w-64 px-4 py-2.5 min-h-[44px] rounded-full bg-white dark:bg-[#0F1624] border border-[#D8DCEB] dark:border-[#2D3B59] text-sm text-[#111827] dark:text-[#F8FAFC] dark:placeholder:text-[#64748B] focus:outline-none focus:border-[#6D4AFF]"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-full bg-[#6D4AFF] hover:bg-[#5B38EE] text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>{advice ? 'Refresh Smart Plan' : 'Get Smart Plan'}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </form>
          </div>

          {advice && (
            <div className="mt-6 space-y-5">
              <div className="rounded-xl bg-white dark:bg-[#182135] border border-[#E4E7F5] dark:border-[#26324B] p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-[#5B43D6] dark:text-[#A78BFA]">
                    Smart Money Coach Assessment
                  </p>
                  <span className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                    Calculated from your recorded entries
                  </span>
                </div>
                <p className="mt-1.5 text-base font-medium text-[#111827] dark:text-[#F8FAFC]">
                  {advice.headline}
                </p>
                <p className="mt-2 text-sm text-[#475569] dark:text-[#CBD5E1]">
                  {advice.goalForecast}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {advice.practicalSteps?.map((step, index) => (
                  <div
                    key={`${step.title}-${index}`}
                    className="rounded-xl bg-white dark:bg-[#182135] border border-[#EAECEF] dark:border-[#26324B] p-5 flex flex-col justify-between gap-3"
                  >
                    <div>
                      <p className="text-xs font-semibold text-[#64748B] dark:text-[#94A3B8]">
                        0{index + 1}. Action Step
                      </p>
                      <h3 className="mt-1 font-display font-semibold text-base text-[#111827] dark:text-[#F8FAFC]">
                        {step.title}
                      </h3>
                      <p className="mt-2 text-sm text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
                        {step.detail}
                      </p>
                    </div>
                    {step.impactINR && (
                      <p className="pt-2 border-t border-[#F1F5F9] dark:border-[#26324B] text-xs font-mono-num font-semibold text-[#16A34A] dark:text-[#4ADE80]">
                        {step.impactINR}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
