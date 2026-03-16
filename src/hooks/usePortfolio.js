import { useState, useCallback } from 'react';
import { seedPortfolio, defaultProfile, seedAccounts } from '../data/seedData';
import { generatePortfolio } from '../services/ai';
import { savePortfolio, getSavedPortfolios, saveProfile, getProfile, saveAccounts, getAccounts } from '../services/storage';

export function usePortfolio() {
  const [profile, setProfile] = useState(() => getProfile() || defaultProfile);
  const [portfolio, setPortfolio] = useState(seedPortfolio);
  const [accounts, setAccounts] = useState(() => getAccounts() || seedAccounts);
  const [savedPortfolios, setSavedPortfolios] = useState(() => getSavedPortfolios());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const updateProfile = useCallback((newProfile) => {
    setProfile(newProfile);
    saveProfile(newProfile);
  }, []);

  const updateAccounts = useCallback((newAccounts) => {
    setAccounts(newAccounts);
    saveAccounts(newAccounts);
  }, []);

  const generate = useCallback(async (profileOverride, accountsOverride) => {
    const p = profileOverride || profile;
    const a = accountsOverride || accounts;
    setLoading(true);
    setError(null);
    try {
      const result = await generatePortfolio(p, a);
      setPortfolio(result);
      const entry = savePortfolio(result, p);
      setSavedPortfolios((prev) => [entry, ...prev].slice(0, 5));
      return result;
    } catch (err) {
      setError(err.message);
      return null;
    } finally {
      setLoading(false);
    }
  }, [profile, accounts]);

  const loadSaved = useCallback((entry) => {
    setPortfolio(entry.portfolio);
    setProfile(entry.profile);
    saveProfile(entry.profile);
  }, []);

  return {
    profile,
    portfolio,
    accounts,
    savedPortfolios,
    loading,
    error,
    updateProfile,
    updateAccounts,
    generate,
    loadSaved,
  };
}
