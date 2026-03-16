import { useState, useEffect } from 'react';
import { generateComparePortfolios } from '../services/ai';
import AllocationChart from './AllocationChart';

export default function CompareMode({ profile, onClose }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    generateComparePortfolios(profile)
      .then((result) => {
        if (!cancelled) setData(result);
      })
      .catch(() => {
        if (!cancelled) setData(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, [profile]);

  const Panel = ({ title, portfolio, accentColor }) => (
    <div className="flex-1 min-w-0">
      <h3 className="font-heading text-lg font-bold mb-1" style={{ color: accentColor }}>
        {title}
      </h3>
      {portfolio && (
        <>
          <p className="text-xs text-gray-500 mb-3">{portfolio.portfolioTheme}</p>
          <p className="text-xs font-semibold text-gray-700 mb-3">
            Expected Return: {portfolio.expectedAnnualReturn}
          </p>
          <AllocationChart holdings={portfolio.holdings} />
          <div className="mt-4 space-y-2">
            {portfolio.holdings.map((h) => (
              <div
                key={h.ticker}
                className="flex items-center justify-between text-sm border border-[var(--color-border)] rounded-lg px-3 py-2"
              >
                <div>
                  <span className="font-semibold">{h.ticker}</span>
                  <span className="text-gray-400 ml-2 text-xs">{h.assetClass}</span>
                </div>
                <span className="font-bold" style={{ color: accentColor }}>
                  {h.allocation}%
                </span>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="modal-backdrop fixed inset-0 bg-black/40" onClick={onClose} />
      <div className="modal-enter relative bg-white rounded-2xl shadow-2xl w-full max-w-5xl max-h-[90vh] overflow-y-auto p-6 md:p-8 z-10">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 cursor-pointer text-xl leading-none"
        >
          &times;
        </button>

        <h2 className="font-heading text-2xl font-bold mb-6">Compare Risk Profiles</h2>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {[0, 1].map((i) => (
              <div key={i} className="space-y-3">
                <div className="skeleton h-6 w-40" />
                <div className="skeleton h-4 w-full" />
                <div className="skeleton h-48 w-full rounded-xl" />
                {[...Array(6)].map((_, j) => (
                  <div key={j} className="skeleton h-10 w-full rounded-lg" />
                ))}
              </div>
            ))}
          </div>
        ) : data ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <Panel title="Conservative" portfolio={data.conservative} accentColor="#059669" />
            <Panel title="Aggressive" portfolio={data.aggressive} accentColor="#DC2626" />
          </div>
        ) : (
          <p className="text-sm text-red-500">Failed to generate comparison. Please try again.</p>
        )}

        <p className="text-[9px] text-gray-400 mt-6 italic">AI-generated portfolios. Not financial advice.</p>
      </div>
    </div>
  );
}
