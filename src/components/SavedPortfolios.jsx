import { format } from 'date-fns';

export default function SavedPortfolios({ portfolios, onLoad, open, onToggle }) {
  return (
    <>
      {/* Mobile toggle */}
      <button
        onClick={onToggle}
        className="lg:hidden fixed bottom-4 right-4 z-40 bg-[var(--color-accent)] text-white w-12 h-12 rounded-full shadow-lg flex items-center justify-center cursor-pointer"
        title="Saved Portfolios"
      >
        <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
          <path d="M4 4a2 2 0 012-2h8a2 2 0 012 2v12l-6-3-6 3V4z" />
        </svg>
      </button>

      {/* Sidebar / Drawer */}
      <div
        className={`fixed lg:static inset-y-0 right-0 z-40 w-72 bg-white border-l border-[var(--color-border)] p-4 transition-transform lg:translate-x-0 ${
          open ? 'translate-x-0' : 'translate-x-full'
        } lg:block`}
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-gray-500">
            Saved Portfolios
          </h3>
          <button onClick={onToggle} className="lg:hidden text-gray-400 hover:text-gray-600 cursor-pointer">
            &times;
          </button>
        </div>

        {portfolios.length === 0 ? (
          <p className="text-xs text-gray-400">No saved portfolios yet. Generate one to get started.</p>
        ) : (
          <div className="space-y-2">
            {portfolios.map((entry) => (
              <div
                key={entry.id}
                className="border border-[var(--color-border)] rounded-xl p-3 hover:border-gray-300 transition-colors"
              >
                <div className="text-xs text-gray-400 mb-1">
                  {format(new Date(entry.timestamp), 'MMM d, yyyy h:mm a')}
                </div>
                <div className="text-xs font-medium text-gray-700 mb-1">
                  {entry.profile.goal} &middot; {entry.profile.risk} &middot; {entry.profile.timeline}y
                </div>
                <div className="text-[10px] text-gray-500 mb-2">
                  {entry.portfolio.holdings.length} holdings &middot;{' '}
                  {entry.portfolio.expectedAnnualReturn} est. return
                </div>
                <button
                  onClick={() => onLoad(entry)}
                  className="text-[11px] font-semibold text-[var(--color-accent)] hover:underline cursor-pointer"
                >
                  Load Portfolio
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Mobile overlay */}
      {open && (
        <div className="fixed inset-0 bg-black/20 z-30 lg:hidden" onClick={onToggle} />
      )}
    </>
  );
}
