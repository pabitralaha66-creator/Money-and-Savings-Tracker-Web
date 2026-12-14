import {
  ArrowLeft,
  Check,
  ChevronDown,
  Pencil,
  TrendingUp,
  User,
} from 'lucide-react';
import {
  HOBBY_OPTIONS,
  OCCUPATION_ROLES,
  type OccupationRole,
  type RiskPreference,
  SIP_HORIZONS_YEARS,
  type UserProfile,
} from '../types/moneywise';
import {
  calculateSipProjection,
  formatCompactINR,
  formatINR,
  getRiskAnnualRate,
  getSipRecommendations,
} from '../utils/finance';

interface ProfileAndSipSectionProps {
  profile: UserProfile;
  isExpanded: boolean;
  onToggleExpand: (expanded: boolean) => void;
  onUpdateProfile: (next: UserProfile) => void;
  onOpenProfileModal: () => void;
}

const QUICK_SIP_AMOUNTS = [500, 1000, 2500, 5000, 10000];

const ROLE_DEFAULT_SIP: Record<OccupationRole, number> = {
  Student: 500,
  Job: 5000,
  Profession: 3000,
  Business: 10000,
  Other: 1500,
};

export function ProfileAndSipSection({
  profile,
  isExpanded,
  onToggleExpand,
  onUpdateProfile,
  onOpenProfileModal,
}: ProfileAndSipSectionProps) {
  const annualRate = getRiskAnnualRate(profile.riskPreference);
  const projections = SIP_HORIZONS_YEARS.map((yr) =>
    calculateSipProjection(profile.monthlySip, yr, annualRate),
  );
  const selectedProjection =
    projections.find((p) => p.years === profile.selectedHorizonYears) || projections[2];

  const recommendations = getSipRecommendations(
    profile.occupation,
    profile.hobbies,
    profile.monthlySip,
    profile.selectedHorizonYears,
  );

  const handleOccupationChange = (role: OccupationRole) => {
    onUpdateProfile({
      ...profile,
      occupation: role,
      monthlySip: ROLE_DEFAULT_SIP[role],
    });
  };

  const handleToggleHobby = (hobby: string) => {
    const exists = profile.hobbies.includes(hobby);
    const nextHobbies = exists
      ? profile.hobbies.filter((h) => h !== hobby)
      : [...profile.hobbies, hobby];
    onUpdateProfile({
      ...profile,
      hobbies: nextHobbies,
    });
  };

  // Compact professional bar when collapsed so Overview sits cleanly at top
  if (!isExpanded) {
    return (
      <section id="profile" className="pt-4 lg:pt-5 pb-1">
        <div className="w-full max-w-[1360px] mx-auto px-3 sm:px-6 lg:px-8">
          <div className="rounded-2xl bg-[#F8F9FE] dark:bg-[#131A2A] border border-[#E5E8F5] dark:border-[#242F47] px-4 lg:px-5 py-3 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-full bg-[#6D4AFF] text-white flex items-center justify-center shrink-0">
                <User className="w-4 h-4" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm">
                  <span className="font-display font-semibold text-[#111827] dark:text-[#F8FAFC] truncate">
                    {profile.name}
                  </span>
                  <span aria-hidden="true" className="text-[#94A3B8] dark:text-[#64748B]">
                    ·
                  </span>
                  <span className="font-medium text-[#5B43D6] dark:text-[#A78BFA]">
                    {profile.occupation}
                  </span>
                  {profile.hobbies.length > 0 && (
                    <>
                      <span
                        aria-hidden="true"
                        className="text-[#94A3B8] dark:text-[#64748B] hidden lg:inline"
                      >
                        ·
                      </span>
                      <span className="hidden lg:inline text-xs text-[#64748B] dark:text-[#94A3B8] truncate max-w-[260px]">
                        {profile.hobbies.slice(0, 2).join(', ')}
                        {profile.hobbies.length > 2 ? ` +${profile.hobbies.length - 2}` : ''}
                      </span>
                    </>
                  )}
                  <span aria-hidden="true" className="text-[#94A3B8] dark:text-[#64748B]">
                    ·
                  </span>
                  <span className="text-xs text-[#475569] dark:text-[#CBD5E1] font-mono-num whitespace-nowrap">
                    SIP {formatINR(profile.monthlySip)}/mo ({selectedProjection.years}y est.{' '}
                    <strong className="text-[#111827] dark:text-[#F8FAFC]">
                      {formatCompactINR(selectedProjection.futureValue)}
                    </strong>
                    )
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onToggleExpand(true)}
              className="inline-flex items-center gap-2 px-4 py-2 min-h-[38px] rounded-full bg-white dark:bg-[#182135] border border-[#D8DCEB] dark:border-[#2D3B59] hover:border-[#6D4AFF] hover:text-[#6D4AFF] dark:hover:border-[#A78BFA] dark:hover:text-[#A78BFA] text-xs font-semibold text-[#111827] dark:text-[#F1F5F9] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>Profile &amp; SIP Planner</span>
              <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>
    );
  }

  // Expanded full Profile & Wealth Roadmap view when user opens Profile
  return (
    <section id="profile" className="pt-3 md:pt-4 lg:pt-6 pb-6 md:pb-8">
      <div className="w-full max-w-[1360px] mx-auto px-2.5 sm:px-6 lg:px-8">
        <div className="rounded-2xl bg-white dark:bg-[#131A2A] border border-[#E2E5F3] dark:border-[#242F47] shadow-[0_12px_32px_-12px_rgba(109,74,255,0.12)] dark:shadow-none p-4 sm:p-5 lg:p-7 space-y-5 lg:space-y-6">
          {/* Header Row */}
          <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4 pb-4 border-b border-[#F1F5F9] dark:border-[#242F47]">
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-[#6D4AFF] text-white flex items-center justify-center shrink-0">
                <User className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-medium text-[#6D4AFF] dark:text-[#A78BFA]">
                  Personal Profile &amp; Wealth Roadmap
                </p>
                <h2 className="font-display font-bold text-lg sm:text-xl lg:text-2xl text-[#111827] dark:text-[#F8FAFC] tracking-tight">
                  {profile.name}’s Profile &amp; SIP Recommendations
                </h2>
                <p className="text-xs text-[#64748B] dark:text-[#94A3B8] mt-0.5">
                  {profile.occupation}
                  {profile.hobbies.length > 0 ? ` · ${profile.hobbies.join(', ')}` : ''}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onOpenProfileModal}
                className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-full bg-[#F6F7FB] dark:bg-[#182135] hover:bg-[#EAECEF] dark:hover:bg-[#1F2B44] text-[#111827] dark:text-[#F1F5F9] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Edit Details</span>
              </button>

              <button
                type="button"
                onClick={() => onToggleExpand(false)}
                className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-full bg-[#111827] dark:bg-[#6D4AFF] hover:bg-[#1F2937] dark:hover:bg-[#5B38EE] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Restore Overview</span>
              </button>
            </div>
          </div>

          {/* Two-column layout on tablet & desktop */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 lg:gap-6 items-stretch">
            {/* Left: Role & Hobby Selector + Tailored Recommendations */}
            <div className="md:col-span-5 rounded-2xl bg-[#F8F9FE] dark:bg-[#0F1624] border border-[#E5E8F5] dark:border-[#242F47] p-4 lg:p-5 flex flex-col justify-between gap-4">
              <div className="space-y-4">
                {/* Occupation / Role Selector */}
                <div>
                  <span className="block text-xs font-semibold text-[#475569] dark:text-[#CBD5E1] mb-2">
                    Select Role (Student, Job, Profession, Business)
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {OCCUPATION_ROLES.map((role) => {
                      const active = profile.occupation === role;
                      return (
                        <button
                          key={role}
                          type="button"
                          onClick={() => handleOccupationChange(role)}
                          className={`px-3 py-1.5 min-h-[36px] rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#6D4AFF] text-white border-[#6D4AFF]'
                              : 'bg-white dark:bg-[#182135] text-[#475569] dark:text-[#CBD5E1] border-[#E2E8F0] dark:border-[#2D3B59] hover:border-[#6D4AFF]'
                          }`}
                        >
                          {role}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Hobbies Selector */}
                <div>
                  <span className="block text-xs font-semibold text-[#475569] dark:text-[#CBD5E1] mb-2">
                    Hobbies &amp; Interests
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {HOBBY_OPTIONS.map((hobby) => {
                      const selected = profile.hobbies.includes(hobby);
                      return (
                        <button
                          key={hobby}
                          type="button"
                          onClick={() => handleToggleHobby(hobby)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[34px] rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                            selected
                              ? 'bg-white dark:bg-[#231D46] text-[#4F2EE5] dark:text-[#C4B5FD] border-[#6D4AFF]'
                              : 'bg-white/60 dark:bg-[#182135] text-[#475569] dark:text-[#CBD5E1] border-[#E2E8F0] dark:border-[#2D3B59] hover:bg-white dark:hover:bg-[#1F2B44]'
                          }`}
                        >
                          {selected && <Check className="w-3 h-3" aria-hidden="true" />}
                          <span>{hobby}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Role-Tailored SIP Recommendations */}
                <div className="space-y-2.5 pt-2 border-t border-[#E5E8F5] dark:border-[#242F47]">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display font-semibold text-sm text-[#111827] dark:text-[#F8FAFC]">
                      Recommended SIP Mix ({profile.occupation})
                    </h3>
                    <span className="text-xs font-mono-num text-[#6D4AFF] dark:text-[#A78BFA] font-semibold">
                      {formatINR(profile.monthlySip)}/mo
                    </span>
                  </div>

                  {recommendations.map((idea) => (
                    <div
                      key={idea.title}
                      className="rounded-xl bg-white dark:bg-[#182135] border border-[#EAECEF] dark:border-[#26324B] p-3.5 space-y-1"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-display font-semibold text-xs sm:text-sm text-[#111827] dark:text-[#F8FAFC]">
                          {idea.title}
                        </p>
                        <span className="font-mono-num text-xs font-semibold text-[#16A34A] dark:text-[#4ADE80] shrink-0">
                          {formatINR(idea.suggestedMonthlyINR)}/mo
                        </span>
                      </div>
                      <p className="text-[11px] font-medium text-[#5B43D6] dark:text-[#A78BFA]">
                        {idea.allocation} · {idea.horizonFocus}
                      </p>
                      <p className="text-xs text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
                        {idea.rationale}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <p className="text-[11px] text-[#64748B] dark:text-[#94A3B8] leading-snug">
                Illustrative compounding projections for educational planning, not financial advice.
              </p>
            </div>

            {/* Right: 5y, 10y, 20y ... 60y SIP Compounding Explorer */}
            <div className="md:col-span-7 rounded-2xl bg-[#FAFBFD] dark:bg-[#0F1624] border border-[#EAECEF] dark:border-[#242F47] p-4 lg:p-5 flex flex-col justify-between gap-4">
              {/* Controls: Monthly SIP & Return Mode */}
              <div className="space-y-3.5">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                  <div className="flex-1">
                    <label
                      htmlFor="sip-monthly-slider"
                      className="block text-xs font-semibold text-[#475569] dark:text-[#CBD5E1] mb-1.5"
                    >
                      Monthly SIP Investment (₹)
                    </label>
                    <div className="flex items-center gap-2.5 sm:gap-3">
                      <div className="relative w-28 sm:w-32 shrink-0">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-[#64748B] dark:text-[#94A3B8]">
                          ₹
                        </span>
                        <input
                          id="sip-monthly-number"
                          type="number"
                          min="100"
                          max="1000000"
                          step="100"
                          value={profile.monthlySip}
                          onChange={(e) => {
                            const v = Number(e.target.value);
                            if (Number.isFinite(v) && v >= 0) {
                              onUpdateProfile({
                                ...profile,
                                monthlySip: Math.min(1000000, Math.max(100, Math.round(v))),
                              });
                            }
                          }}
                          className="w-full pl-7 pr-2 py-2 min-h-[40px] rounded-xl bg-white dark:bg-[#131A2A] border border-[#D8DCEB] dark:border-[#2D3B59] text-sm font-mono-num font-semibold text-[#111827] dark:text-[#F8FAFC] focus:outline-none focus:border-[#6D4AFF]"
                        />
                      </div>
                      <input
                        id="sip-monthly-slider"
                        type="range"
                        min="500"
                        max="25000"
                        step="500"
                        value={Math.min(25000, profile.monthlySip)}
                        onChange={(e) =>
                          onUpdateProfile({
                            ...profile,
                            monthlySip: Number(e.target.value),
                          })
                        }
                        className="w-full accent-[#6D4AFF] cursor-pointer"
                        aria-label="Monthly SIP slider"
                      />
                    </div>
                  </div>

                  <div>
                    <span className="block text-xs font-semibold text-[#475569] dark:text-[#CBD5E1] mb-1.5">
                      Return Rate
                    </span>
                    <div className="flex items-center gap-1 p-1 rounded-xl bg-white dark:bg-[#131A2A] border border-[#E2E8F0] dark:border-[#2D3B59]">
                      {(
                        [
                          {id: 'conservative', label: '8%'},
                          {id: 'balanced', label: '11%'},
                          {id: 'growth', label: '13%'},
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() =>
                            onUpdateProfile({...profile, riskPreference: opt.id as RiskPreference})
                          }
                          className={`px-3 py-1.5 min-h-[32px] rounded-lg text-xs font-mono-num font-semibold transition-colors cursor-pointer ${
                            profile.riskPreference === opt.id
                              ? 'bg-[#6D4AFF] text-white'
                              : 'text-[#64748B] dark:text-[#94A3B8] hover:text-[#111827] dark:hover:text-white'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Quick SIP presets */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-xs text-[#64748B] dark:text-[#94A3B8] mr-1">Quick:</span>
                  {QUICK_SIP_AMOUNTS.map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => onUpdateProfile({...profile, monthlySip: amt})}
                      className={`px-2.5 py-1 rounded-full text-xs font-mono-num font-medium border cursor-pointer transition-colors ${
                        profile.monthlySip === amt
                          ? 'bg-[#F3F0FF] dark:bg-[#231D46] border-[#6D4AFF] text-[#4F2EE5] dark:text-[#C4B5FD]'
                          : 'bg-white dark:bg-[#182135] border-[#E2E8F0] dark:border-[#2D3B59] text-[#475569] dark:text-[#CBD5E1] hover:border-[#6D4AFF]'
                      }`}
                    >
                      {formatINR(amt)}
                    </button>
                  ))}
                </div>

                {/* Horizon Selector (5y, 10y, 20y, 30y, 40y, 50y, 60y) */}
                <div>
                  <span className="block text-xs font-semibold text-[#475569] dark:text-[#CBD5E1] mb-1.5">
                    Investment Horizon (5y to 60y)
                  </span>
                  <div className="grid grid-cols-4 md:grid-cols-7 gap-1.5">
                    {SIP_HORIZONS_YEARS.map((yr) => {
                      const active = profile.selectedHorizonYears === yr;
                      return (
                        <button
                          key={yr}
                          type="button"
                          onClick={() =>
                            onUpdateProfile({...profile, selectedHorizonYears: yr})
                          }
                          className={`py-2 min-h-[38px] rounded-xl text-xs font-mono-num font-semibold border transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#111827] dark:bg-[#6D4AFF] text-white border-[#111827] dark:border-[#6D4AFF]'
                              : 'bg-white dark:bg-[#182135] text-[#475569] dark:text-[#CBD5E1] border-[#E2E8F0] dark:border-[#2D3B59] hover:border-[#6D4AFF]'
                          }`}
                        >
                          {yr}y
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Highlighted Horizon Result Card */}
              <div className="rounded-2xl bg-gradient-to-br from-[#6D4AFF] to-[#5131DB] text-white p-4 lg:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-white/80">
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    <TrendingUp className="w-4 h-4" aria-hidden="true" />
                    <span>
                      {selectedProjection.years}-Year SIP Estimate ({annualRate}% p.a.)
                    </span>
                  </span>
                  <span className="font-mono-num">
                    {selectedProjection.wealthMultiplier}x total invested
                  </span>
                </div>

                <div className="mt-1.5 font-mono-num text-2xl sm:text-3xl font-bold">
                  {formatCompactINR(selectedProjection.futureValue)}
                </div>
                <p className="text-xs text-white/75 font-mono-num mt-0.5">
                  Exact estimate: {formatINR(selectedProjection.futureValue)}
                </p>

                <div className="mt-3.5 pt-3 border-t border-white/15 grid grid-cols-2 gap-4 text-xs sm:text-sm">
                  <div>
                    <span className="text-white/75 block text-xs">Total Invested</span>
                    <span className="font-mono-num font-semibold">
                      {formatCompactINR(selectedProjection.totalInvested)}
                    </span>
                  </div>
                  <div>
                    <span className="text-white/75 block text-xs">Estimated Compounding Gain</span>
                    <span className="font-mono-num font-semibold">
                      +{formatCompactINR(selectedProjection.estimatedReturns)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Full 5y -> 60y Growth Comparison Grid */}
              <div>
                <div className="flex items-center justify-between text-xs font-semibold text-[#475569] dark:text-[#CBD5E1] mb-2">
                  <span>Long-Term Compounding Milestones (5y – 60y)</span>
                  <span className="font-mono-num">{formatINR(profile.monthlySip)}/mo</span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
                  {projections.map((p) => {
                    const isSelected = p.years === profile.selectedHorizonYears;
                    const investedPct =
                      p.futureValue > 0
                        ? Math.max(4, Math.round((p.totalInvested / p.futureValue) * 100))
                        : 100;
                    return (
                      <button
                        key={p.years}
                        type="button"
                        onClick={() =>
                          onUpdateProfile({...profile, selectedHorizonYears: p.years})
                        }
                        className={`text-left rounded-xl p-2.5 border transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-[#F3F0FF] dark:bg-[#231D46] border-[#6D4AFF] dark:border-[#A78BFA]'
                            : 'bg-white dark:bg-[#182135] border-[#EAECEF] dark:border-[#26324B] hover:border-[#CBD5E1] dark:hover:border-[#475569]'
                        }`}
                      >
                        <div className="flex items-center justify-between text-xs font-mono-num">
                          <span className="font-bold text-[#111827] dark:text-[#F8FAFC]">
                            {p.years}y
                          </span>
                          <span className="text-[11px] text-[#6D4AFF] dark:text-[#A78BFA] font-semibold">
                            {p.wealthMultiplier}x
                          </span>
                        </div>
                        <div className="mt-1 font-mono-num text-xs sm:text-sm font-bold text-[#111827] dark:text-[#F8FAFC] truncate">
                          {formatCompactINR(p.futureValue)}
                        </div>
                        <div className="mt-0.5 text-[10px] font-mono-num text-[#64748B] dark:text-[#94A3B8] truncate">
                          In: {formatCompactINR(p.totalInvested)}
                        </div>
                        <div className="mt-1.5 w-full h-1.5 rounded-full bg-[#6D4AFF]/20 dark:bg-[#6D4AFF]/30 overflow-hidden">
                          <div
                            className="h-full bg-[#6D4AFF] rounded-full"
                            style={{width: `${100 - investedPct}%`}}
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
