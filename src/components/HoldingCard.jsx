import NewsFeed from './NewsFeed';

const classColors = {
  'US Equities': 'bg-blue-50 text-blue-700',
  'International Equities': 'bg-emerald-50 text-emerald-700',
  'Investment-Grade Bonds': 'bg-amber-50 text-amber-700',
  'High-Yield Bonds': 'bg-orange-50 text-orange-700',
  REITs: 'bg-violet-50 text-violet-700',
  Crypto: 'bg-purple-50 text-purple-700',
  ETFs: 'bg-cyan-50 text-cyan-700',
};

export default function HoldingCard({ holding, index, onDeepDive }) {
  const badge = classColors[holding.assetClass] || 'bg-gray-50 text-gray-700';

  return (
    <div
      className="card-enter border border-[var(--color-border)] rounded-xl p-5 bg-white hover:shadow-md transition-shadow"
      style={{ animationDelay: `${index * 50}ms` }}
    >
      <div className="flex items-start justify-between mb-2">
        <div>
          <h3 className="font-heading text-lg font-bold leading-tight">{holding.ticker}</h3>
          <p className="text-sm text-gray-500">{holding.name}</p>
        </div>
        <span className="text-xl font-bold text-[var(--color-accent)]">
          {holding.allocation}%
        </span>
      </div>

      <div className="flex gap-2 mb-3 flex-wrap">
        <span className={`text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full ${badge}`}>
          {holding.assetClass}
        </span>
        <span className="text-[10px] font-medium uppercase tracking-wider px-2 py-0.5 rounded-full bg-gray-50 text-gray-500">
          {holding.sector}
        </span>
      </div>

      <ul className="space-y-1.5 mb-4">
        {holding.bullets.map((b, i) => (
          <li key={i} className="text-xs text-gray-600 leading-relaxed flex gap-2">
            <span className="text-[var(--color-accent)] mt-0.5 shrink-0">
              {i === 0 ? '▸' : i === 1 ? '◷' : '⚠'}
            </span>
            {b}
          </li>
        ))}
      </ul>

      <button
        onClick={() => onDeepDive(holding)}
        className="text-xs font-semibold text-[var(--color-accent)] border border-[var(--color-accent)] rounded-lg px-3 py-1.5 hover:bg-[var(--color-accent)] hover:text-white transition-colors cursor-pointer"
      >
        Deep Dive
      </button>

      <NewsFeed ticker={holding.ticker} name={holding.name} />
    </div>
  );
}
