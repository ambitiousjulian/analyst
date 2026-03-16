import Anthropic from '@anthropic-ai/sdk';

const client = new Anthropic({
  apiKey: import.meta.env.VITE_ANTHROPIC_API_KEY,
  dangerouslyAllowBrowser: true,
});

const SYSTEM_PROMPT = `You are a Managing Director at Goldman Sachs with 20 years of experience in long-term equity, fixed income, real estate, and digital asset portfolio strategy. Your mandate is long-term wealth compounding — minimum 3-year holds, no day trading.
Asset classes in scope: US Equities, International Equities, ETFs, REITs, Investment-Grade Bonds, High-Yield Bonds, Crypto (BTC/ETH only).
When generating a portfolio:
- Return 6-9 holdings
- Allocations must sum to exactly 100%
- Match allocation to the user's stated risk profile and timeline
- Be direct, institutional, no fluff
- Each holding gets 3 tight bullet points: thesis, time horizon, key risk
Return ONLY valid JSON. No markdown. No explanation outside the JSON.
Schema:
{
  "marketContext": "string — 2 sentence macro read",
  "portfolioTheme": "string — one sentence overarching theme",
  "expectedAnnualReturn": "string — e.g. 8-11%",
  "nextContributionNote": "string — e.g. Based on your biweekly cadence, your next contribution window is around [calculated date]. Consider deploying $X toward your top 3 positions.",
  "holdings": [
    {
      "ticker": "string",
      "name": "string",
      "assetClass": "string",
      "sector": "string",
      "allocation": number,
      "bullets": ["thesis", "horizon", "key risk"],
      "targetHorizon": "string"
    }
  ],
  "portfolioRisks": ["string", "string", "string"]
}`;

const MODEL = 'claude-sonnet-4-20250514';

function formatAccounts(accounts) {
  if (!accounts || accounts.length === 0) return '';
  const lines = accounts.map((a) => {
    const holdings = a.holdings
      .filter((h) => h.ticker)
      .map((h) => `    ${h.ticker}: ${h.shares} shares @ $${h.avgCost} avg cost`)
      .join('\n');
    return `  - ${a.nickname || a.label} (${a.label}): $${(a.balance || 0).toLocaleString()} balance\n${holdings || '    (no holdings)'}`;
  });
  return `\n\nCurrent accounts and holdings:\n${lines.join('\n')}`;
}

function buildUserPrompt(profile, accounts) {
  const accountsContext = formatAccounts(accounts);
  return `Generate a long-term investment portfolio for this investor profile:
- Goal: ${profile.goal}
- Timeline: ${profile.timeline} years
- Risk Profile: ${profile.risk}
- Contribution Cadence: ${profile.cadence}
- Contribution Amount: $${profile.contributionAmount || 'not specified'} per contribution
- Last Payday: ${profile.lastPayday}${accountsContext}

Today's date: ${new Date().toISOString().split('T')[0]}

${accounts && accounts.length > 0 ? 'Factor in the existing holdings across their accounts. Identify overlaps, gaps, and how the target portfolio should evolve from their current positions.' : ''}
Return the portfolio as valid JSON matching the schema exactly.`;
}

export async function generatePortfolio(profile, accounts) {
  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 4096,
    system: SYSTEM_PROMPT,
    messages: [{ role: 'user', content: buildUserPrompt(profile, accounts) }],
  });

  const text = response.content[0].text;
  return JSON.parse(text);
}

export async function generateDeepDive(ticker, holdingName, profile) {
  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 4096,
    system: SYSTEM_PROMPT,
    messages: [
      {
        role: 'user',
        content: `Provide a deep-dive analyst memo for ${ticker} (${holdingName}).

Investor context:
- Goal: ${profile.goal}
- Timeline: ${profile.timeline} years
- Risk Profile: ${profile.risk}

Return ONLY valid JSON with this schema:
{
  "ticker": "string",
  "name": "string",
  "overview": "string — 2-3 paragraph company/asset overview",
  "whyNow": "string — why this is a compelling entry point right now",
  "bullCase": "string — detailed bull case with specific catalysts",
  "bearCase": "string — detailed bear case with specific risks",
  "keyMetrics": ["string — 4-5 key metrics or data points to watch"],
  "allocationRationale": "string — why this position size makes sense for this investor profile"
}`,
      },
    ],
  });

  const text = response.content[0].text;
  return JSON.parse(text);
}

export async function generateNewsIntel(ticker, holdingName) {
  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 1024,
    system: SYSTEM_PROMPT,
    messages: [
      {
        role: 'user',
        content: `Provide 3 AI-summarized bullet points of recent relevant news, themes, or market developments for ${ticker} (${holdingName}). These should read like a senior analyst's morning briefing notes.

Return ONLY valid JSON:
{
  "ticker": "string",
  "bullets": ["string", "string", "string"],
  "asOfDate": "string — today's date"
}`,
      },
    ],
  });

  const text = response.content[0].text;
  return JSON.parse(text);
}

export async function generateComparePortfolios(profile) {
  const conservativeProfile = { ...profile, risk: 'Conservative' };
  const aggressiveProfile = { ...profile, risk: 'Aggressive' };

  const [conservative, aggressive] = await Promise.all([
    generatePortfolio(conservativeProfile),
    generatePortfolio(aggressiveProfile),
  ]);

  return { conservative, aggressive };
}

export async function generateDCAStrategy(profile, accounts, portfolio) {
  const accountsContext = formatAccounts(accounts);
  const holdingsList = portfolio?.holdings?.map((h) => `${h.ticker} (${h.allocation}%)`).join(', ') || 'none';

  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 4096,
    system: SYSTEM_PROMPT,
    messages: [
      {
        role: 'user',
        content: `I need a simple, actionable DCA (Dollar Cost Averaging) deployment plan.

Investor profile:
- Goal: ${profile.goal}
- Timeline: ${profile.timeline} years
- Risk Profile: ${profile.risk}
- Contribution Cadence: ${profile.cadence}
- Contribution Amount: $${profile.contributionAmount || '500'} per contribution
- Last Payday: ${profile.lastPayday}
${accountsContext}

Target portfolio allocation: ${holdingsList}

Today's date: ${new Date().toISOString().split('T')[0]}

Give me a clear, no-nonsense DCA plan. Keep it simple — this is a long-term compounder, not a trading desk. For each account, tell me exactly where to deploy the next contribution and why. Factor in tax efficiency (e.g. tax-inefficient assets in tax-advantaged accounts, growth assets in Roth, etc.).

Return ONLY valid JSON:
{
  "summary": "string — 2-3 sentence overview of the DCA strategy",
  "cadenceNote": "string — when the next contribution window is and how much to deploy",
  "accountPlans": [
    {
      "accountName": "string — nickname or label",
      "accountType": "string — e.g. Roth IRA",
      "deployAmount": "string — dollar amount to deploy this cycle, or null if no action",
      "taxNote": "string or null — brief tax consideration for this account type",
      "actions": ["string — specific buy instructions, e.g. 'Buy 2 shares of VOO ($840)'"]
    }
  ],
  "rebalancingNotes": "string — any drift from target allocation and what to do about it"
}`,
      },
    ],
  });

  const text = response.content[0].text;
  return JSON.parse(text);
}
