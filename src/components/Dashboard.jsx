import { useState } from 'react';
import { addDays, format } from 'date-fns';
import AllocationChart from './AllocationChart';
import HoldingCard from './HoldingCard';
import SkeletonCard from './SkeletonCard';
import OnboardingModal from './OnboardingModal';
import DeepDiveModal from './DeepDiveModal';
import CompareMode from './CompareMode';
import SavedPortfolios from './SavedPortfolios';
import AccountsModal from './AccountsModal';
import DCAStrategy from './DCAStrategy';

function getNextContribution(cadence, lastPayday) {
  if (!lastPayday) return 'N/A';
  const d = new Date(lastPayday + 'T00:00:00');
  const today = new Date();
  let next = d;
  const increment = cadence === 'Weekly' ? 7 : cadence === 'Biweekly' ? 14 : 30;
  while (next <= today) {
    next = addDays(next, increment);
  }
  return format(next, 'MMM d, yyyy');
}

export default function Dashboard({
  portfolio, profile, accounts, loading, error,
  onGenerate, onUpdateProfile, onUpdateAccounts,
  savedPortfolios, onLoadSaved,
}) {
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [showAccounts, setShowAccounts] = useState(false);
  const [deepDiveHolding, setDeepDiveHolding] = useState(null);
  const [showCompare, setShowCompare] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const handleProfileSubmit = (newProfile) => {
    onUpdateProfile(newProfile);
    setShowOnboarding(false);
    onGenerate(newProfile);
  };

  const handleAccountsSave = (newAccounts) => {
    onUpdateAccounts(newAccounts);
    setShowAccounts(false);
  };

  const totalBalance = accounts.reduce((sum, a) => sum + (a.balance || 0), 0);

  return (
    <div className="min-h-screen bg-white flex">
      <div className="flex-1 min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-20 bg-white/80 backdrop-blur-md border-b border-[var(--color-border)]">
          <div className="max-w-6xl mx-auto px-4 md:px-6 h-14 flex items-center justify-between">
            <h1 className="font-heading text-xl font-extrabold tracking-tight">
              <span className="text-[var(--color-accent)]">Folio</span>
            </h1>
            <div className="flex items-center gap-4">
              <button
                onClick={() => setShowAccounts(true)}
                className="text-sm font-medium text-gray-600 hover:text-[var(--color-accent)] transition-colors cursor-pointer"
              >
                My Accounts
              </button>
              <button
                onClick={() => setShowOnboarding(true)}
                className="text-sm font-medium text-gray-600 hover:text-[var(--color-accent)] transition-colors cursor-pointer"
              >
                Customize Profile
              </button>
            </div>
          </div>
        </header>

        <main className="max-w-6xl mx-auto px-4 md:px-6 py-6">
          {/* Summary Strip */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-6">
            {[
              { label: 'Goal', value: profile.goal },
              { label: 'Timeline', value: `${profile.timeline} years` },
              { label: 'Risk Profile', value: profile.risk },
              { label: 'Accounts', value: accounts.length > 0 ? `${accounts.length} · $${totalBalance.toLocaleString()}` : 'None' },
              { label: 'Next Contribution', value: getNextContribution(profile.cadence, profile.lastPayday) },
            ].map((item) => (
              <div key={item.label} className="bg-[var(--color-surface)] rounded-xl px-4 py-3 border border-[var(--color-border)]">
                <div className="text-[10px] uppercase tracking-wider text-gray-400 font-semibold">{item.label}</div>
                <div className="text-sm font-bold mt-0.5">{item.value}</div>
              </div>
            ))}
          </div>

          {/* Error */}
          {error && (
            <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-sm text-red-600">
              {error}
            </div>
          )}

          {/* Market Context + Theme */}
          {portfolio && !loading && (
            <div className="card-enter mb-6 bg-[var(--color-surface)] rounded-xl p-4 border border-[var(--color-border)]">
              <p className="text-sm text-gray-600 leading-relaxed">{portfolio.marketContext}</p>
              <p className="text-sm font-semibold mt-2">{portfolio.portfolioTheme}</p>
              <div className="flex flex-wrap gap-4 mt-3 text-xs text-gray-500">
                <span>Expected Return: <strong className="text-[var(--color-ink)]">{portfolio.expectedAnnualReturn}</strong></span>
                {portfolio.nextContributionNote && (
                  <span className="text-[var(--color-accent)]">{portfolio.nextContributionNote}</span>
                )}
              </div>
            </div>
          )}

          {/* DCA Strategy */}
          {!loading && (
            <DCAStrategy profile={profile} accounts={accounts} portfolio={portfolio} />
          )}

          {/* Allocation Chart */}
          {portfolio && !loading && (
            <div className="card-enter mb-6" style={{ animationDelay: '50ms' }}>
              <h2 className="font-heading text-lg font-bold mb-3">Target Allocation</h2>
              <AllocationChart holdings={portfolio.holdings} />
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-wrap gap-3 mb-6">
            <button
              onClick={() => onGenerate()}
              disabled={loading}
              className={`bg-[var(--color-accent)] text-white text-sm font-semibold px-5 py-2.5 rounded-xl hover:bg-[var(--color-accent-light)] transition-colors cursor-pointer disabled:opacity-60 ${
                loading ? 'pulse-loading' : ''
              }`}
            >
              {loading ? 'Generating...' : 'Regenerate Portfolio'}
            </button>
            <button
              onClick={() => setShowCompare(true)}
              disabled={loading}
              className="border border-[var(--color-border)] text-sm font-semibold px-5 py-2.5 rounded-xl hover:border-gray-300 transition-colors cursor-pointer disabled:opacity-60"
            >
              Compare Risk Profiles
            </button>
            <button
              onClick={() => setShowAccounts(true)}
              className="border border-[var(--color-border)] text-sm font-semibold px-5 py-2.5 rounded-xl hover:border-gray-300 transition-colors cursor-pointer"
            >
              Import Accounts
            </button>
          </div>

          {/* Holdings Grid */}
          <h2 className="font-heading text-lg font-bold mb-3">Holdings</h2>
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
              {[...Array(6)].map((_, i) => (
                <SkeletonCard key={i} />
              ))}
            </div>
          ) : portfolio ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
              {portfolio.holdings.map((h, i) => (
                <HoldingCard
                  key={h.ticker}
                  holding={h}
                  index={i}
                  onDeepDive={setDeepDiveHolding}
                />
              ))}
            </div>
          ) : null}

          {/* Portfolio Risks */}
          {portfolio?.portfolioRisks && !loading && (
            <div className="card-enter mb-8 bg-amber-50/50 border border-amber-200 rounded-xl p-4">
              <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-amber-700 mb-2">
                Portfolio Risks
              </h3>
              <ul className="space-y-1.5">
                {portfolio.portfolioRisks.map((r, i) => (
                  <li key={i} className="text-xs text-amber-800 leading-relaxed flex gap-2">
                    <span className="shrink-0">&#9888;</span>
                    {r}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Disclaimer */}
          <footer className="border-t border-[var(--color-border)] pt-4 pb-8">
            <p className="text-[10px] text-gray-400 text-center leading-relaxed">
              Folio is an AI research tool. Not financial advice. Not a brokerage. Always consult a licensed financial advisor.
            </p>
          </footer>
        </main>
      </div>

      {/* Saved Portfolios Sidebar */}
      <SavedPortfolios
        portfolios={savedPortfolios}
        onLoad={onLoadSaved}
        open={drawerOpen}
        onToggle={() => setDrawerOpen(!drawerOpen)}
      />

      {/* Modals */}
      {showOnboarding && (
        <OnboardingModal
          profile={profile}
          onClose={() => setShowOnboarding(false)}
          onSubmit={handleProfileSubmit}
        />
      )}
      {showAccounts && (
        <AccountsModal
          accounts={accounts}
          onClose={() => setShowAccounts(false)}
          onSave={handleAccountsSave}
        />
      )}
      {deepDiveHolding && (
        <DeepDiveModal
          holding={deepDiveHolding}
          profile={profile}
          onClose={() => setDeepDiveHolding(null)}
        />
      )}
      {showCompare && (
        <CompareMode
          profile={profile}
          onClose={() => setShowCompare(false)}
        />
      )}
    </div>
  );
}
