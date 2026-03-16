export const defaultProfile = {
  goal: 'Build Wealth',
  timeline: '10',
  risk: 'Balanced',
  cadence: 'Biweekly',
  lastPayday: new Date().toISOString().split('T')[0],
};

export const seedPortfolio = {
  marketContext:
    'US equities remain resilient amid moderating inflation and steady labor markets. Fixed income offers attractive real yields as the Fed holds rates, creating a favorable environment for diversified long-term allocators.',
  portfolioTheme:
    'Core growth allocation with quality tilt, anchored by broad equity exposure and complemented by income-generating fixed income and real assets.',
  expectedAnnualReturn: '8-11%',
  nextContributionNote:
    'Based on your biweekly cadence, your next contribution window is around two weeks from your last payday. Consider deploying capital toward your top 3 positions.',
  holdings: [
    {
      ticker: 'VOO',
      name: 'Vanguard S&P 500 ETF',
      assetClass: 'US Equities',
      sector: 'Broad Market',
      allocation: 30,
      bullets: [
        'Core US large-cap exposure at rock-bottom cost — the backbone of any long-term portfolio',
        'Hold indefinitely; 10+ year compounding horizon',
        'Concentration risk in mega-cap tech names that dominate the index',
      ],
      targetHorizon: '10+ years',
    },
    {
      ticker: 'MSFT',
      name: 'Microsoft Corporation',
      assetClass: 'US Equities',
      sector: 'Technology',
      allocation: 15,
      bullets: [
        'Dominant cloud and enterprise software franchise with durable recurring revenue and AI optionality',
        '5-10 year hold as cloud and AI adoption cycles play out',
        'Regulatory scrutiny and elevated valuation multiples relative to growth deceleration',
      ],
      targetHorizon: '5-10 years',
    },
    {
      ticker: 'VXUS',
      name: 'Vanguard Total International Stock ETF',
      assetClass: 'International Equities',
      sector: 'Broad International',
      allocation: 12,
      bullets: [
        'Diversification into ex-US developed and emerging markets at historically attractive valuations',
        '7-10 year horizon to capture mean reversion in international equities',
        'Currency headwinds and geopolitical risk in key markets',
      ],
      targetHorizon: '7-10 years',
    },
    {
      ticker: 'BND',
      name: 'Vanguard Total Bond Market ETF',
      assetClass: 'Investment-Grade Bonds',
      sector: 'Fixed Income',
      allocation: 15,
      bullets: [
        'High-quality duration exposure providing portfolio ballast and attractive real yields',
        '3-5 year hold; benefits from eventual rate normalization',
        'Duration risk if inflation re-accelerates forcing further rate hikes',
      ],
      targetHorizon: '3-5 years',
    },
    {
      ticker: 'VNQ',
      name: 'Vanguard Real Estate ETF',
      assetClass: 'REITs',
      sector: 'Real Estate',
      allocation: 10,
      bullets: [
        'Inflation-hedging real asset exposure with growing dividend stream from diversified REIT portfolio',
        '5-7 year hold through the real estate cycle recovery',
        'Office and commercial real estate headwinds from remote work structural shift',
      ],
      targetHorizon: '5-7 years',
    },
    {
      ticker: 'AMZN',
      name: 'Amazon.com Inc.',
      assetClass: 'US Equities',
      sector: 'Consumer / Cloud',
      allocation: 8,
      bullets: [
        'AWS cloud dominance plus retail margin expansion create a compelling dual-engine growth story',
        '5-10 year hold as cloud and advertising revenue scale',
        'Antitrust risk and capital intensity of logistics and data center buildout',
      ],
      targetHorizon: '5-10 years',
    },
    {
      ticker: 'BTC',
      name: 'Bitcoin',
      assetClass: 'Crypto',
      sector: 'Digital Assets',
      allocation: 5,
      bullets: [
        'Asymmetric upside as institutional adoption accelerates post-ETF approval and supply halvings compound scarcity',
        '5+ year hold; position sized for volatility',
        'Regulatory uncertainty and extreme drawdown risk — size accordingly',
      ],
      targetHorizon: '5+ years',
    },
    {
      ticker: 'ETH',
      name: 'Ethereum',
      assetClass: 'Crypto',
      sector: 'Digital Assets',
      allocation: 5,
      bullets: [
        'Leading smart contract platform with deflationary tokenomics and growing DeFi/NFT ecosystem value accrual',
        '5+ year hold as Layer 2 scaling matures',
        'Execution risk on roadmap and competitive pressure from alternative L1s',
      ],
      targetHorizon: '5+ years',
    },
  ],
  portfolioRisks: [
    'Elevated equity concentration in US large-cap tech could amplify drawdowns in a sector rotation',
    'Rising real rates would pressure both bond and REIT allocations simultaneously',
    'Crypto allocation introduces tail risk — 50%+ drawdowns are historically normal in that asset class',
  ],
};
