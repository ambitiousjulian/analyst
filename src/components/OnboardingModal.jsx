import { useState } from 'react';

const goals = ['Build Wealth', 'Retire Early', 'Beat S&P', 'Preserve Capital', 'Save for Major Purchase'];
const timelines = ['5', '10', '20+'];
const risks = [
  { value: 'Conservative', desc: 'Capital preservation first. Lower volatility, steadier returns. Heavy bond/income tilt.' },
  { value: 'Balanced', desc: 'Growth with guardrails. Mix of equities and fixed income. Moderate drawdown tolerance.' },
  { value: 'Aggressive', desc: 'Maximum growth. High equity concentration, crypto exposure. Comfortable with 30%+ drawdowns.' },
];
const cadences = ['Weekly', 'Biweekly', 'Monthly'];

export default function OnboardingModal({ profile, onClose, onSubmit }) {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    goal: profile.goal,
    timeline: profile.timeline,
    risk: profile.risk,
    cadence: profile.cadence,
    lastPayday: profile.lastPayday,
    contributionAmount: profile.contributionAmount || '500',
  });

  const set = (key, val) => setForm((p) => ({ ...p, [key]: val }));

  const handleSubmit = () => {
    onSubmit(form);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="modal-backdrop fixed inset-0 bg-black/40" onClick={onClose} />
      <div className="modal-enter relative bg-white rounded-2xl shadow-2xl w-full max-w-lg p-6 md:p-8 z-10">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 cursor-pointer text-xl leading-none"
        >
          &times;
        </button>

        <div className="mb-6">
          <h2 className="font-heading text-xl font-bold">Customize Profile</h2>
          <div className="flex gap-1 mt-3">
            {[1, 2, 3, 4].map((s) => (
              <div
                key={s}
                className={`h-1 flex-1 rounded-full transition-colors ${
                  s <= step ? 'bg-[var(--color-accent)]' : 'bg-gray-200'
                }`}
              />
            ))}
          </div>
        </div>

        {step === 1 && (
          <div>
            <label className="text-sm font-semibold text-gray-700 mb-3 block">Investment Goal</label>
            <div className="space-y-2">
              {goals.map((g) => (
                <button
                  key={g}
                  onClick={() => set('goal', g)}
                  className={`w-full text-left px-4 py-3 rounded-xl border text-sm font-medium transition-colors cursor-pointer ${
                    form.goal === g
                      ? 'border-[var(--color-accent)] bg-blue-50 text-[var(--color-accent)]'
                      : 'border-[var(--color-border)] hover:border-gray-300'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 2 && (
          <div>
            <label className="text-sm font-semibold text-gray-700 mb-3 block">Investment Timeline</label>
            <div className="grid grid-cols-3 gap-3">
              {timelines.map((t) => (
                <button
                  key={t}
                  onClick={() => set('timeline', t)}
                  className={`px-4 py-4 rounded-xl border text-center font-semibold transition-colors cursor-pointer ${
                    form.timeline === t
                      ? 'border-[var(--color-accent)] bg-blue-50 text-[var(--color-accent)]'
                      : 'border-[var(--color-border)] hover:border-gray-300'
                  }`}
                >
                  {t} years
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 3 && (
          <div>
            <label className="text-sm font-semibold text-gray-700 mb-3 block">Risk Profile</label>
            <div className="space-y-3">
              {risks.map((r) => (
                <button
                  key={r.value}
                  onClick={() => set('risk', r.value)}
                  className={`w-full text-left px-4 py-3 rounded-xl border transition-colors cursor-pointer ${
                    form.risk === r.value
                      ? 'border-[var(--color-accent)] bg-blue-50'
                      : 'border-[var(--color-border)] hover:border-gray-300'
                  }`}
                >
                  <div className={`text-sm font-semibold ${form.risk === r.value ? 'text-[var(--color-accent)]' : ''}`}>
                    {r.value}
                  </div>
                  <div className="text-xs text-gray-500 mt-0.5">{r.desc}</div>
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 4 && (
          <div>
            <label className="text-sm font-semibold text-gray-700 mb-3 block">Contribution Cadence</label>
            <div className="grid grid-cols-3 gap-3 mb-5">
              {cadences.map((c) => (
                <button
                  key={c}
                  onClick={() => set('cadence', c)}
                  className={`px-4 py-3 rounded-xl border text-sm font-medium text-center transition-colors cursor-pointer ${
                    form.cadence === c
                      ? 'border-[var(--color-accent)] bg-blue-50 text-[var(--color-accent)]'
                      : 'border-[var(--color-border)] hover:border-gray-300'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
            <label className="text-sm font-semibold text-gray-700 mb-2 block">Contribution Amount ($)</label>
            <input
              type="number"
              value={form.contributionAmount}
              onChange={(e) => set('contributionAmount', e.target.value)}
              placeholder="e.g. 500"
              className="w-full border border-[var(--color-border)] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[var(--color-accent)] mb-4"
            />
            <label className="text-sm font-semibold text-gray-700 mb-2 block">Last Payday</label>
            <input
              type="date"
              value={form.lastPayday}
              onChange={(e) => set('lastPayday', e.target.value)}
              className="w-full border border-[var(--color-border)] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[var(--color-accent)]"
            />
          </div>
        )}

        <div className="flex justify-between mt-8">
          <button
            onClick={() => (step > 1 ? setStep(step - 1) : onClose())}
            className="text-sm text-gray-500 hover:text-gray-700 cursor-pointer font-medium"
          >
            {step > 1 ? 'Back' : 'Cancel'}
          </button>
          <button
            onClick={() => (step < 4 ? setStep(step + 1) : handleSubmit())}
            className="bg-[var(--color-accent)] text-white text-sm font-semibold px-6 py-2.5 rounded-xl hover:bg-[var(--color-accent-light)] transition-colors cursor-pointer"
          >
            {step < 4 ? 'Continue' : 'Generate Portfolio'}
          </button>
        </div>
      </div>
    </div>
  );
}
