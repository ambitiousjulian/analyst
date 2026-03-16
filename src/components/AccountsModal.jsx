import { useState } from 'react';
import { accountTypes } from '../data/seedData';

const emptyHolding = () => ({ ticker: '', shares: '', avgCost: '' });
const emptyAccount = () => ({
  id: Date.now().toString(),
  type: 'taxable',
  label: 'Taxable Brokerage',
  nickname: '',
  balance: '',
  holdings: [emptyHolding()],
});

export default function AccountsModal({ accounts, onClose, onSave }) {
  const [list, setList] = useState(accounts.length > 0 ? accounts : [emptyAccount()]);
  const [activeIdx, setActiveIdx] = useState(0);

  const updateAccount = (idx, key, val) => {
    setList((prev) => prev.map((a, i) => (i === idx ? { ...a, [key]: val } : a)));
  };

  const updateHolding = (accIdx, hIdx, key, val) => {
    setList((prev) =>
      prev.map((a, i) => {
        if (i !== accIdx) return a;
        const holdings = a.holdings.map((h, j) => (j === hIdx ? { ...h, [key]: val } : h));
        return { ...a, holdings };
      })
    );
  };

  const addHolding = (accIdx) => {
    setList((prev) =>
      prev.map((a, i) => (i === accIdx ? { ...a, holdings: [...a.holdings, emptyHolding()] } : a))
    );
  };

  const removeHolding = (accIdx, hIdx) => {
    setList((prev) =>
      prev.map((a, i) => {
        if (i !== accIdx) return a;
        return { ...a, holdings: a.holdings.filter((_, j) => j !== hIdx) };
      })
    );
  };

  const addAccount = () => {
    const acc = emptyAccount();
    setList((prev) => [...prev, acc]);
    setActiveIdx(list.length);
  };

  const removeAccount = (idx) => {
    if (list.length <= 1) return;
    setList((prev) => prev.filter((_, i) => i !== idx));
    setActiveIdx((prev) => Math.max(0, prev >= idx ? prev - 1 : prev));
  };

  const handleTypeChange = (idx, type) => {
    const match = accountTypes.find((t) => t.value === type);
    updateAccount(idx, 'type', type);
    updateAccount(idx, 'label', match?.label || type);
  };

  const handleSave = () => {
    const cleaned = list.map((a) => ({
      ...a,
      balance: parseFloat(a.balance) || 0,
      holdings: a.holdings
        .filter((h) => h.ticker.trim())
        .map((h) => ({
          ticker: h.ticker.toUpperCase().trim(),
          shares: parseFloat(h.shares) || 0,
          avgCost: parseFloat(h.avgCost) || 0,
        })),
    }));
    onSave(cleaned);
  };

  const acct = list[activeIdx];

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

        <h2 className="font-heading text-xl font-bold mb-1">My Accounts</h2>
        <p className="text-xs text-gray-500 mb-5">
          Import your current holdings so the advisor can build a DCA strategy around what you already own.
        </p>

        {/* Account tabs */}
        <div className="flex gap-2 mb-5 flex-wrap">
          {list.map((a, i) => (
            <button
              key={a.id}
              onClick={() => setActiveIdx(i)}
              className={`text-xs font-semibold px-3 py-1.5 rounded-lg border transition-colors cursor-pointer ${
                i === activeIdx
                  ? 'border-[var(--color-accent)] bg-blue-50 text-[var(--color-accent)]'
                  : 'border-[var(--color-border)] text-gray-500 hover:border-gray-300'
              }`}
            >
              {a.nickname || a.label || `Account ${i + 1}`}
            </button>
          ))}
          <button
            onClick={addAccount}
            className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-dashed border-gray-300 text-gray-400 hover:text-[var(--color-accent)] hover:border-[var(--color-accent)] transition-colors cursor-pointer"
          >
            + Add Account
          </button>
        </div>

        {/* Active account form */}
        {acct && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-gray-600 mb-1 block">Account Type</label>
                <select
                  value={acct.type}
                  onChange={(e) => handleTypeChange(activeIdx, e.target.value)}
                  className="w-full border border-[var(--color-border)] rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-[var(--color-accent)] bg-white"
                >
                  {accountTypes.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
                <p className="text-[10px] text-gray-400 mt-1">
                  {accountTypes.find((t) => t.value === acct.type)?.desc}
                </p>
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-600 mb-1 block">Nickname</label>
                <input
                  type="text"
                  value={acct.nickname}
                  onChange={(e) => updateAccount(activeIdx, 'nickname', e.target.value)}
                  placeholder="e.g. Main Brokerage"
                  className="w-full border border-[var(--color-border)] rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-[var(--color-accent)]"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-600 mb-1 block">Approximate Total Balance ($)</label>
              <input
                type="number"
                value={acct.balance}
                onChange={(e) => updateAccount(activeIdx, 'balance', e.target.value)}
                placeholder="e.g. 45000"
                className="w-full border border-[var(--color-border)] rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-[var(--color-accent)]"
              />
            </div>

            {/* Holdings table */}
            <div>
              <label className="text-xs font-semibold text-gray-600 mb-2 block">Current Holdings</label>
              <div className="space-y-2">
                {acct.holdings.map((h, hIdx) => (
                  <div key={hIdx} className="flex gap-2 items-center">
                    <input
                      type="text"
                      value={h.ticker}
                      onChange={(e) => updateHolding(activeIdx, hIdx, 'ticker', e.target.value)}
                      placeholder="Ticker"
                      className="w-24 border border-[var(--color-border)] rounded-lg px-2.5 py-2 text-sm focus:outline-none focus:border-[var(--color-accent)] uppercase"
                    />
                    <input
                      type="number"
                      value={h.shares}
                      onChange={(e) => updateHolding(activeIdx, hIdx, 'shares', e.target.value)}
                      placeholder="Shares"
                      className="w-24 border border-[var(--color-border)] rounded-lg px-2.5 py-2 text-sm focus:outline-none focus:border-[var(--color-accent)]"
                    />
                    <input
                      type="number"
                      value={h.avgCost}
                      onChange={(e) => updateHolding(activeIdx, hIdx, 'avgCost', e.target.value)}
                      placeholder="Avg Cost"
                      className="flex-1 border border-[var(--color-border)] rounded-lg px-2.5 py-2 text-sm focus:outline-none focus:border-[var(--color-accent)]"
                    />
                    <button
                      onClick={() => removeHolding(activeIdx, hIdx)}
                      className="text-gray-300 hover:text-red-400 cursor-pointer text-lg leading-none shrink-0"
                    >
                      &times;
                    </button>
                  </div>
                ))}
              </div>
              <button
                onClick={() => addHolding(activeIdx)}
                className="text-xs text-[var(--color-accent)] font-semibold mt-2 hover:underline cursor-pointer"
              >
                + Add Holding
              </button>
            </div>

            {list.length > 1 && (
              <button
                onClick={() => removeAccount(activeIdx)}
                className="text-xs text-red-400 hover:text-red-600 font-medium cursor-pointer"
              >
                Remove this account
              </button>
            )}
          </div>
        )}

        <div className="flex justify-between mt-8">
          <button
            onClick={onClose}
            className="text-sm text-gray-500 hover:text-gray-700 cursor-pointer font-medium"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="bg-[var(--color-accent)] text-white text-sm font-semibold px-6 py-2.5 rounded-xl hover:bg-[var(--color-accent-light)] transition-colors cursor-pointer"
          >
            Save Accounts
          </button>
        </div>
      </div>
    </div>
  );
}
