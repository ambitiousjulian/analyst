const PORTFOLIOS_KEY = 'folio_saved_portfolios';
const PROFILE_KEY = 'folio_user_profile';

export function savePortfolio(portfolio, profile) {
  const saved = getSavedPortfolios();
  const entry = {
    id: Date.now().toString(),
    timestamp: new Date().toISOString(),
    profile: { ...profile },
    portfolio: { ...portfolio },
  };
  saved.unshift(entry);
  // Keep only last 5
  const trimmed = saved.slice(0, 5);
  localStorage.setItem(PORTFOLIOS_KEY, JSON.stringify(trimmed));
  return entry;
}

export function getSavedPortfolios() {
  try {
    const raw = localStorage.getItem(PORTFOLIOS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveProfile(profile) {
  localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
}

export function getProfile() {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}
