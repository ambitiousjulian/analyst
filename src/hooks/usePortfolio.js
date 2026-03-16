import { useState, useCallback } from 'react';
import { seedPortfolio, defaultProfile } from '../data/seedData';
import { generatePortfolio } from '../services/ai';
import { savePortfolio, getSavedPortfolios, saveProfile, getProfile } from '../services/storage';

export function usePortfolio() {
  const [profile, setProfile] = useState(() => getProfile() || defaultProfile);
  const [portfolio, setPortfolio] = useState(seedPortfolio);
  const [savedPortfolios, setSavedPortfolios] = useState(() => getSavedPortfolios());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const updateProfile = useCallback((newProfile) => {
    setProfile(newProfile);
    saveProfile(newProfile);
  }, []);

  const generate = useCallback(async (profileOverride) => {
    const p = profileOverride || profile;
    setLoading(true);
    setError(null);
    try {
      const result = await generatePortfolio(p);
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
  }, [profile]);

  const loadSaved = useCallback((entry) => {
    setPortfolio(entry.portfolio);
    setProfile(entry.profile);
    saveProfile(entry.profile);
  }, []);

  return {
    profile,
    portfolio,
    savedPortfolios,
    loading,
    error,
    updateProfile,
    generate,
    loadSaved,
  };
}
