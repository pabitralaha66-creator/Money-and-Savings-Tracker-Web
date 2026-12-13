import {Check, User, X} from 'lucide-react';
import {useEffect, useState} from 'react';
import {
  HOBBY_OPTIONS,
  OCCUPATION_ROLES,
  type OccupationRole,
  type RiskPreference,
  type UserProfile,
} from '../types/moneywise';

interface ProfileModalProps {
  isOpen: boolean;
  profile: UserProfile;
  onClose: () => void;
  onSave: (next: UserProfile) => void;
}

const ROLE_DEFAULT_SIP: Record<OccupationRole, number> = {
  Student: 500,
  Job: 5000,
  Profession: 3000,
  Business: 10000,
  Other: 1500,
};

export function ProfileModal({isOpen, profile, onClose, onSave}: ProfileModalProps) {
  const [name, setName] = useState(profile.name);
  const [occupation, setOccupation] = useState<OccupationRole>(profile.occupation);
  const [hobbies, setHobbies] = useState<string[]>(profile.hobbies);
  const [monthlySipRaw, setMonthlySipRaw] = useState(String(profile.monthlySip));
  const [riskPreference, setRiskPreference] = useState<RiskPreference>(profile.riskPreference);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setName(profile.name);
    setOccupation(profile.occupation);
    setHobbies(profile.hobbies);
    setMonthlySipRaw(String(profile.monthlySip));
    setRiskPreference(profile.riskPreference);
    setError('');
  }, [isOpen, profile]);

  if (!isOpen) return null;

  const toggleHobby = (hobby: string) => {
    setHobbies((prev) =>
      prev.includes(hobby) ? prev.filter((h) => h !== hobby) : [...prev, hobby],
    );
  };

  const handleRolePick = (nextRole: OccupationRole) => {
    setOccupation(nextRole);
    setMonthlySipRaw(String(ROLE_DEFAULT_SIP[nextRole]));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim() || 'Student';
    const sip = Number(monthlySipRaw.trim());
    if (!Number.isFinite(sip) || sip < 100 || sip > 1000000) {
      setError('Enter a monthly SIP amount between ₹100 and ₹10,00,000.');
      return;
    }

    onSave({
      ...profile,
      name: trimmedName.slice(0, 40),
      occupation,
      hobbies,
      monthlySip: Math.round(sip),
      riskPreference,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-[#0F172A]/45 dark:bg-black/70 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-modal-title"
    >
      <div className="w-full max-w-lg rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#131A2A] border border-[#E5E7EB] dark:border-[#242F47] shadow-xl p-5 sm:p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#F1F5F9] dark:border-[#242F47]">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-full bg-[#F1EEFF] dark:bg-[#231D46] text-[#6D4AFF] dark:text-[#A78BFA] flex items-center justify-center">
              <User className="w-4 h-4" aria-hidden="true" />
            </span>
            <h2
              id="profile-modal-title"
              className="font-display font-bold text-lg text-[#111827] dark:text-[#F8FAFC]"
            >
              Profile &amp; Investment Preferences
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close profile window"
            className="w-9 h-9 rounded-full flex items-center justify-center text-[#64748B] dark:text-[#94A3B8] hover:text-[#111827] dark:hover:text-white hover:bg-[#F1F5F9] dark:hover:bg-[#1E293B] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-5">
          {/* Name */}
          <div>
            <label
              htmlFor="profile-name"
              className="block text-xs font-medium text-[#475569] dark:text-[#CBD5E1] mb-1.5"
            >
              Display Name (Sample / Nickname)
            </label>
            <input
              id="profile-name"
              type="text"
              maxLength={40}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Kabir"
              className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl bg-white dark:bg-[#0F1624] border border-[#D8DCEB] dark:border-[#2D3B59] text-sm text-[#111827] dark:text-[#F8FAFC] dark:placeholder:text-[#64748B] focus:outline-none focus:border-[#6D4AFF]"
            />
          </div>

          {/* Occupation / Role Selector */}
          <div>
            <span className="block text-xs font-medium text-[#475569] dark:text-[#CBD5E1] mb-2">
              Role / Background
            </span>
            <div className="flex flex-wrap gap-2">
              {OCCUPATION_ROLES.map((role) => {
                const active = occupation === role;
                return (
                  <button
                    key={role}
                    type="button"
                    onClick={() => handleRolePick(role)}
                    className={`px-3.5 py-2 min-h-[40px] rounded-xl text-xs sm:text-sm font-semibold border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#6D4AFF] text-white border-[#6D4AFF]'
                        : 'bg-[#FAFBFD] dark:bg-[#182135] text-[#475569] dark:text-[#CBD5E1] border-[#E2E8F0] dark:border-[#2D3B59] hover:border-[#6D4AFF]'
                    }`}
                  >
                    {role}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Hobbies & Interests Selector */}
          <div>
            <span className="block text-xs font-medium text-[#475569] dark:text-[#CBD5E1] mb-2">
              Hobbies &amp; Personal Interests
            </span>
            <div className="flex flex-wrap gap-2">
              {HOBBY_OPTIONS.map((hobby) => {
                const selected = hobbies.includes(hobby);
                return (
                  <button
                    key={hobby}
                    type="button"
                    onClick={() => toggleHobby(hobby)}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                      selected
                        ? 'bg-[#F3F0FF] dark:bg-[#231D46] text-[#4F2EE5] dark:text-[#C4B5FD] border-[#6D4AFF]'
                        : 'bg-white dark:bg-[#182135] text-[#475569] dark:text-[#CBD5E1] border-[#E2E8F0] dark:border-[#2D3B59] hover:border-[#CBD5E1]'
                    }`}
                  >
                    {selected && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                    <span>{hobby}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Monthly SIP & Risk Preference */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="profile-sip-amount"
                className="block text-xs font-medium text-[#475569] dark:text-[#CBD5E1] mb-1.5"
              >
                Monthly SIP Amount (₹)
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-[#64748B] dark:text-[#94A3B8]">
                  ₹
                </span>
                <input
                  id="profile-sip-amount"
                  type="number"
                  min="100"
                  max="1000000"
                  step="50"
                  value={monthlySipRaw}
                  onChange={(e) => {
                    setMonthlySipRaw(e.target.value);
                    setError('');
                  }}
                  className="w-full pl-8 pr-3.5 py-2.5 min-h-[44px] rounded-xl bg-white dark:bg-[#0F1624] border border-[#D8DCEB] dark:border-[#2D3B59] text-sm font-mono-num text-[#111827] dark:text-[#F8FAFC] focus:outline-none focus:border-[#6D4AFF]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="profile-risk"
                className="block text-xs font-medium text-[#475569] dark:text-[#CBD5E1] mb-1.5"
              >
                Return Profile (Illustrative)
              </label>
              <select
                id="profile-risk"
                value={riskPreference}
                onChange={(e) => setRiskPreference(e.target.value as RiskPreference)}
                className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl border border-[#D8DCEB] dark:border-[#2D3B59] text-sm text-[#111827] dark:text-[#F8FAFC] bg-white dark:bg-[#0F1624] focus:outline-none focus:border-[#6D4AFF]"
              >
                <option value="conservative">Conservative (~8% p.a.)</option>
                <option value="balanced">Balanced (~11% p.a.)</option>
                <option value="growth">Growth Equity (~13% p.a.)</option>
              </select>
            </div>
          </div>

          {error && (
            <p className="text-xs text-[#DC2626] dark:text-[#F87171]" role="alert">
              {error}
            </p>
          )}

          <div className="pt-2 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 min-h-[44px] rounded-full border border-[#D8DCEB] dark:border-[#2D3B59] text-sm font-medium text-[#475569] dark:text-[#CBD5E1] hover:text-[#111827] dark:hover:text-white cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 min-h-[44px] rounded-full bg-[#6D4AFF] text-white text-sm font-semibold hover:bg-[#5B38EE] transition-colors cursor-pointer"
            >
              Save Profile
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
