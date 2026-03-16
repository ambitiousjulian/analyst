import { usePortfolio } from './hooks/usePortfolio';
import Dashboard from './components/Dashboard';

function App() {
  const {
    profile,
    portfolio,
    savedPortfolios,
    loading,
    error,
    updateProfile,
    generate,
    loadSaved,
  } = usePortfolio();

  return (
    <Dashboard
      portfolio={portfolio}
      profile={profile}
      loading={loading}
      error={error}
      onGenerate={generate}
      onUpdateProfile={updateProfile}
      savedPortfolios={savedPortfolios}
      onLoadSaved={loadSaved}
    />
  );
}

export default App;
