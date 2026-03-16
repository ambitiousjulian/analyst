import { useState, useEffect } from 'react';
import { generateDeepDive } from '../services/ai';

export default function DeepDiveModal({ holding, profile, onClose }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    generateDeepDive(holding.ticker, holding.name, profile)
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
  }, [holding.ticker, holding.name, profile]);

  const Section = ({ title, children }) => (
    <div className="mb-5">
      <h4 className="font-heading text-sm font-bold text-[var(--color-ink)] mb-1.5 uppercase tracking-wide">
        {title}
      </h4>
      <div className="text-sm text-gray-600 leading-relaxed">{children}</div>
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="modal-backdrop fixed inset-0 bg-black/40" onClick={onClose} />
      <div className="modal-enter relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[85vh] overflow-y-auto p-6 md:p-8 z-10">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 cursor-pointer text-xl leading-none"
        >
          &times;
        </button>

        <div className="mb-6">
          <h2 className="font-heading text-2xl font-bold">{holding.ticker}</h2>
          <p className="text-sm text-gray-500">{holding.name} — Analyst Deep Dive</p>
        </div>

        {loading ? (
          <div className="space-y-4">
            {[...Array(6)].map((_, i) => (
              <div key={i}>
                <div className="skeleton h-4 w-32 mb-2" />
                <div className="skeleton h-3 w-full mb-1" />
                <div className="skeleton h-3 w-5/6 mb-1" />
                <div className="skeleton h-3 w-4/5" />
              </div>
            ))}
          </div>
        ) : data ? (
          <>
            <Section title="Overview">{data.overview}</Section>
            <Section title="Why Now">{data.whyNow}</Section>
            <Section title="Bull Case">{data.bullCase}</Section>
            <Section title="Bear Case">{data.bearCase}</Section>
            <Section title="Key Metrics to Watch">
              <ul className="space-y-1 mt-1">
                {data.keyMetrics?.map((m, i) => (
                  <li key={i} className="flex gap-2 text-sm">
                    <span className="text-[var(--color-accent)] shrink-0">&#8226;</span>
                    {m}
                  </li>
                ))}
              </ul>
            </Section>
            <Section title="Allocation Rationale">{data.allocationRationale}</Section>
          </>
        ) : (
          <p className="text-sm text-red-500">Failed to load analysis. Please try again.</p>
        )}

        <p className="text-[9px] text-gray-400 mt-4 italic">AI-generated analysis. Not financial advice.</p>
      </div>
    </div>
  );
}
