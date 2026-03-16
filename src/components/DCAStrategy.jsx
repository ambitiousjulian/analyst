import { useState } from 'react';
import { generateDCAStrategy } from '../services/ai';

export default function DCAStrategy({ profile, accounts, portfolio }) {
  const [strategy, setStrategy] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const totalBalance = accounts.reduce((sum, a) => sum + (a.balance || 0), 0);
  const totalHoldings = accounts.reduce((sum, a) => sum + a.holdings.length, 0);

  const handleGenerate = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await generateDCAStrategy(profile, accounts, portfolio);
      setStrategy(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card-enter mb-6">
      <div className="flex items-center justify-between mb-3">
        <h2 className="font-heading text-lg font-bold">DCA Strategy</h2>
        {accounts.length > 0 && (
          <div className="flex items-center gap-3 text-xs text-gray-500">
            <span>{accounts.length} account{accounts.length !== 1 ? 's' : ''}</span>
            <span>${totalBalance.toLocaleString()} total</span>
            <span>{totalHoldings} positions</span>
          </div>
        )}
      </div>

      {accounts.length === 0 ? (
        <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl p-5 text-center">
          <p className="text-sm text-gray-500 mb-1">No accounts imported yet.</p>
          <p className="text-xs text-gray-400">
            Add your accounts (taxable, Roth IRA, 401k, etc.) to get a personalized DCA strategy.
          </p>
        </div>
      ) : !strategy && !loading ? (
        <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl p-5">
          <div className="flex flex-wrap gap-2 mb-4">
            {accounts.map((a) => (
              <div
                key={a.id}
                className="bg-white border border-[var(--color-border)] rounded-lg px-3 py-2 text-xs"
              >
                <div className="font-semibold">{a.nickname || a.label}</div>
                <div className="text-gray-400 mt-0.5">
                  ${(a.balance || 0).toLocaleString()} &middot; {a.holdings.length} holding{a.holdings.length !== 1 ? 's' : ''}
                </div>
              </div>
            ))}
          </div>
          <button
            onClick={handleGenerate}
            className="bg-[var(--color-accent)] text-white text-sm font-semibold px-5 py-2.5 rounded-xl hover:bg-[var(--color-accent-light)] transition-colors cursor-pointer"
          >
            Generate DCA Plan
          </button>
          <p className="text-[10px] text-gray-400 mt-2">
            The advisor will analyze your current positions across all accounts and recommend how to deploy your ${profile.cadence.toLowerCase()} ${profile.contributionAmount ? `$${profile.contributionAmount}` : ''} contribution.
          </p>
        </div>
      ) : loading ? (
        <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl p-5 space-y-3">
          <div className="skeleton h-4 w-48" />
          <div className="skeleton h-3 w-full" />
          <div className="skeleton h-3 w-5/6" />
          <div className="skeleton h-20 w-full rounded-lg" />
          <div className="skeleton h-20 w-full rounded-lg" />
          <div className="skeleton h-20 w-full rounded-lg" />
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4">
          <p className="text-sm text-red-600">{error}</p>
          <button
            onClick={handleGenerate}
            className="text-xs text-red-500 font-semibold mt-2 hover:underline cursor-pointer"
          >
            Retry
          </button>
        </div>
      ) : strategy ? (
        <div className="space-y-4">
          {/* Summary */}
          <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl p-4">
            <p className="text-sm text-gray-600 leading-relaxed">{strategy.summary}</p>
            {strategy.cadenceNote && (
              <p className="text-xs text-[var(--color-accent)] font-medium mt-2">{strategy.cadenceNote}</p>
            )}
          </div>

          {/* Per-account instructions */}
          {strategy.accountPlans?.map((plan, i) => (
            <div
              key={i}
              className="card-enter border border-[var(--color-border)] rounded-xl p-4 bg-white"
              style={{ animationDelay: `${i * 50}ms` }}
            >
              <div className="flex items-center justify-between mb-2">
                <div>
                  <h4 className="font-heading text-sm font-bold">{plan.accountName}</h4>
                  <span className="text-[10px] uppercase tracking-wider text-gray-400 font-semibold">
                    {plan.accountType}
                  </span>
                </div>
                {plan.deployAmount && (
                  <span className="text-lg font-bold text-[var(--color-accent)]">
                    ${plan.deployAmount}
                  </span>
                )}
              </div>

              {plan.taxNote && (
                <p className="text-[10px] bg-amber-50 text-amber-700 rounded-lg px-2 py-1 mb-2 inline-block">
                  {plan.taxNote}
                </p>
              )}

              <ul className="space-y-1.5">
                {plan.actions?.map((action, j) => (
                  <li key={j} className="text-xs text-gray-600 leading-relaxed flex gap-2">
                    <span className="text-[var(--color-accent)] shrink-0 mt-0.5">&#9654;</span>
                    {action}
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* Rebalancing notes */}
          {strategy.rebalancingNotes && (
            <div className="bg-blue-50/50 border border-blue-200 rounded-xl p-4">
              <h4 className="font-heading text-xs font-bold uppercase tracking-wider text-blue-700 mb-1.5">
                Rebalancing Notes
              </h4>
              <p className="text-xs text-blue-800 leading-relaxed">{strategy.rebalancingNotes}</p>
            </div>
          )}

          <div className="flex gap-3">
            <button
              onClick={handleGenerate}
              className="text-xs font-semibold text-[var(--color-accent)] border border-[var(--color-accent)] rounded-lg px-3 py-1.5 hover:bg-[var(--color-accent)] hover:text-white transition-colors cursor-pointer"
            >
              Refresh Strategy
            </button>
          </div>

          <p className="text-[9px] text-gray-400 italic">AI-generated DCA strategy. Not financial advice.</p>
        </div>
      ) : null}
    </div>
  );
}
