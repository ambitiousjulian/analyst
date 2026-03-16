import { useState } from 'react';
import { generateNewsIntel } from '../services/ai';

export default function NewsFeed({ ticker, name }) {
  const [open, setOpen] = useState(false);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleToggle = async () => {
    if (!open && !data) {
      setLoading(true);
      setOpen(true);
      try {
        const result = await generateNewsIntel(ticker, name);
        setData(result);
      } catch {
        setData({ bullets: ['Unable to fetch intel at this time.'] });
      } finally {
        setLoading(false);
      }
    } else {
      setOpen(!open);
    }
  };

  return (
    <div className="mt-3 border-t border-[var(--color-border)] pt-3">
      <button
        onClick={handleToggle}
        className="text-xs font-medium text-[var(--color-accent)] hover:underline cursor-pointer flex items-center gap-1"
      >
        <svg width="14" height="14" viewBox="0 0 20 20" fill="currentColor">
          <path d="M10 2a8 8 0 100 16 8 8 0 000-16zm1 11H9v-2h2v2zm0-4H9V5h2v4z" />
        </svg>
        {open ? 'Hide' : 'Latest'} Intel
        <svg
          width="12"
          height="12"
          viewBox="0 0 20 20"
          fill="currentColor"
          className={`transition-transform ${open ? 'rotate-180' : ''}`}
        >
          <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" />
        </svg>
      </button>

      {open && (
        <div className="mt-2">
          <div className="text-[10px] uppercase tracking-wider text-gray-400 font-semibold mb-1.5 flex items-center gap-1">
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-[var(--color-accent)]" />
            AI Market Intel
          </div>
          {loading ? (
            <div className="space-y-2">
              <div className="skeleton h-3 w-full" />
              <div className="skeleton h-3 w-5/6" />
              <div className="skeleton h-3 w-4/5" />
            </div>
          ) : (
            <ul className="space-y-1.5">
              {data?.bullets?.map((b, i) => (
                <li key={i} className="text-xs text-gray-600 leading-relaxed flex gap-2">
                  <span className="text-[var(--color-accent)] mt-0.5 shrink-0">&#8226;</span>
                  {b}
                </li>
              ))}
            </ul>
          )}
          <p className="text-[9px] text-gray-400 mt-2 italic">AI-generated summary. Not financial advice.</p>
        </div>
      )}
    </div>
  );
}
