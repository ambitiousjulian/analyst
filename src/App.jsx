import { usePortfolio } from './hooks/usePortfolio';
import Dashboard from './components/Dashboard';

function App() {
  const {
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
  } = usePortfolio();

  return (
    <Dashboard
      portfolio={portfolio}
      profile={profile}
      accounts={accounts}
      loading={loading}
      error={error}
      onGenerate={generate}
      onUpdateProfile={updateProfile}
      onUpdateAccounts={updateAccounts}
      savedPortfolios={savedPortfolios}
      onLoadSaved={loadSaved}
    />
  );
}

export default App;
