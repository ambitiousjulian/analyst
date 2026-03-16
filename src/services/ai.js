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

function buildUserPrompt(profile) {
  return `Generate a long-term investment portfolio for this investor profile:
- Goal: ${profile.goal}
- Timeline: ${profile.timeline} years
- Risk Profile: ${profile.risk}
- Contribution Cadence: ${profile.cadence}
- Last Payday: ${profile.lastPayday}

Today's date: ${new Date().toISOString().split('T')[0]}

Return the portfolio as valid JSON matching the schema exactly.`;
}

export async function generatePortfolio(profile) {
  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 4096,
    system: SYSTEM_PROMPT,
    messages: [{ role: 'user', content: buildUserPrompt(profile) }],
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
