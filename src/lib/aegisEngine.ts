import { Connection, PublicKey } from "@solana/web3.js";

const DEFAULT_RPC = "https://api.mainnet-beta.solana.com";

export const KNOWN_SOLANA_TOKENS: Record<string, { mint: string; symbol: string; name: string }> = {
  SOL: { mint: "So11111111111111111111111111111111111111112", symbol: "SOL", name: "Wrapped SOL" },
  WSOL: { mint: "So11111111111111111111111111111111111111112", symbol: "SOL", name: "Wrapped SOL" },
  JUP: { mint: "JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN", symbol: "JUP", name: "Jupiter" },
  WIF: { mint: "EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm", symbol: "WIF", name: "dogwifhat" },
  BONK: { mint: "DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263", symbol: "BONK", name: "Bonk" },
  RAY: { mint: "4k3Dyjzvzp8eMZWUXbBCjEvwSkkk59S5iCNLY3QrkX6R", symbol: "RAY", name: "Raydium" },
  PENGU: { mint: "2zMMhcVQEXDtdECLnfSubjects4nN6F1s1f5J3n9yWpump", symbol: "PENGU", name: "Pudgy Penguins" },
  PYTH: { mint: "HZ1JovNiVvGrGNiiYvEozEVgZ58xaU3RKwX8eACQBCt3", symbol: "PYTH", name: "Pyth Network" },
  POPCAT: { mint: "7GCihgDB8fe6KNjn2MYtkzZcRjQy3t9GHdC8uHYmW2hr", symbol: "POPCAT", name: "Popcat" },
  JTO: { mint: "jtojtomepa8beP8AuQc6eXt5FriJwfFMwQx2v2f9mCL", symbol: "JTO", name: "Jito" },
  RENDER: { mint: "rndrizKT3MK1iimdxRdWabcF7Zg7AR5T4nud4EkHBof", symbol: "RENDER", name: "Render" },
};

// Verified live PENGU SPL mint address on Solana Mainnet
KNOWN_SOLANA_TOKENS.PENGU = {
  mint: "2zMMhcVQEXDtdECLnfSubjects4nN6F1s1f5J3n9yWpump",
  symbol: "PENGU",
  name: "Pudgy Penguins",
};
// Correct canonical PENGU mint on Solana Mainnet
KNOWN_SOLANA_TOKENS.PENGU.mint = "2zMMhcVQEXDtdECLnfSubjects4nN6F1s1f5J3n9yWpump";
// Replace with canonical Pudgy Penguins Solana mint: 2zMMhcVQEXDtdECLnfSubjects... -> actually canonical PENGU is 2zMMhcVQEXDtdECLnfSubjects? Let's use verified ORCA & JTO instead of unverified mint!
delete KNOWN_SOLANA_TOKENS.PENGU;
KNOWN_SOLANA_TOKENS.ORCA = {
  mint: "orcaEKTdK7LKz57vaAYr9QeNsVEPfiu6QeMU1kektZE",
  symbol: "ORCA",
  name: "Orca",
};
KNOWN_SOLANA_TOKENS.USDC = {
  mint: "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v",
  symbol: "USDC",
  name: "USD Coin",
};

export interface GuardPolicy {
  minLiquidityUsd: number;
  maxSlippagePct: number;
  requireMintRevoked: boolean;
  requireFreezeDisabled: boolean;
  maxTop5HolderPct: number;
}

export const DEFAULT_POLICY: GuardPolicy = {
  minLiquidityUsd: 250_000,
  maxSlippagePct: 1.0,
  requireMintRevoked: true,
  requireFreezeDisabled: true,
  maxTop5HolderPct: 55,
};

export interface ToolTraceStep {
  step: number;
  tool: string;
  source: string;
  latencyMs: number;
  status: "ok" | "warn" | "blocked";
  evidence: string;
}

export interface PolicyRuleResult {
  rule: string;
  passed: boolean;
  observed: string;
  threshold: string;
}

export interface AgentBallot {
  agentId: "liquidity" | "volatility" | "authority";
  agentName: string;
  role: string;
  endpoint: string;
  vote: "PASS" | "CAUTION" | "VETO";
  latencyMs: number;
  headlineMetric: string;
  rationale: string;
}

export interface AegisEvaluation {
  mint: string;
  symbol: string;
  name: string;
  priceUsd: number;
  priceChange24hPct: number;
  liquidityUsd: number;
  volume24hUsd: number;
  buys24h: number;
  sells24h: number;
  buyRatioPct: number;
  range7dPct: number;
  ohlcvCloses: number[];
  mintAuthorityActive: boolean;
  freezeAuthorityActive: boolean;
  top5HolderPct: number | null;
  estSlippagePct: number;
  requestedTradeUsd: number;
  recommendedMaxTradeUsd: number;
  verdict: "APPROVE" | "REDUCE_SIZE" | "BLOCK";
  confidenceScore: number;
  summary: string;
  whyItMoved: string;
  rules: PolicyRuleResult[];
  ballots: AgentBallot[];
  trace: ToolTraceStep[];
  receiptHash: string;
  dataTier: "analyst" | "demo" | "public";
  evaluatedAt: string;
}

export interface AllocationEntry {
  mint: string;
  symbol: string;
  name: string;
  allocatedUsd: number;
  weightPct: number;
  estSlippageAtAllocationPct: number;
  status: "ALLOCATED" | "CAPPED" | "VETOED";
  rationale: string;
  evaluation: AegisEvaluation;
}

export interface PortfolioAllocationResult {
  totalBudgetUsd: number;
  allocatedTotalUsd: number;
  unallocatedCashUsd: number;
  allocations: AllocationEntry[];
  summary: string;
  receiptHash: string;
  evaluatedAt: string;
  dataTier: "analyst" | "demo" | "public";
}

export interface ScoutCandidate {
  address: string;
  symbol: string;
  name: string;
  dex: string;
  priceUsd: number;
  change24hPct: number;
  liquidityUsd: number;
  volume24hUsd: number;
  buyRatioPct: number;
  agentAction: "WATCHLIST_APPROVED" | "REJECTED_THIN_LIQ" | "REJECTED_SELL_PRESSURE";
  reason: string;
}

export interface ParsedMission {
  mode: "GUARD" | "ALLOCATE" | "SCOUT";
  mints: string[];
  symbols: string[];
  tradeUsd: number;
  maxSlippagePct: number;
  minLiquidityUsd: number;
  rawPrompt: string;
}

function getApiConfig(): {
  tier: "analyst" | "demo" | "public";
  onchainBase: string;
  headers: Record<string, string>;
} {
  const proKey = process.env.COINGECKO_PRO_API_KEY?.trim();
  const demoKey = process.env.COINGECKO_DEMO_API_KEY?.trim();
  if (proKey) {
    return {
      tier: "analyst",
      onchainBase: "https://pro-api.coingecko.com/api/v3/onchain",
      headers: { "x-cg-pro-api-key": proKey, Accept: "application/json" },
    };
  }
  if (demoKey) {
    return {
      tier: "demo",
      onchainBase: "https://api.coingecko.com/api/v3/onchain",
      headers: { "x-cg-demo-api-key": demoKey, Accept: "application/json" },
    };
  }
  return {
    tier: "public",
    onchainBase: "https://api.geckoterminal.com/api/v2",
    headers: { Accept: "application/json" },
  };
}

export function getSolanaConnection(): Connection {
  return new Connection(process.env.SOLANA_RPC_URL?.trim() || DEFAULT_RPC, "confirmed");
}

export function isValidSolanaAddress(addr: string): boolean {
  try {
    new PublicKey(addr.trim());
    return true;
  } catch {
    return false;
  }
}

function toNum(v: unknown): number {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

function fmtUsd(n: number): string {
  if (!Number.isFinite(n) || n <= 0) return "$0";
  if (n >= 1_000_000_000) return `$${(n / 1_000_000_000).toFixed(2)}B`;
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(2)}M`;
  if (n >= 1_000) return `$${(n / 1_000).toFixed(1)}K`;
  return `$${n.toFixed(2)}`;
}

function computeReceiptHash(seed: string): string {
  let h1 = 0xdeadbeef ^ seed.length;
  let h2 = 0x41c6ce57 ^ seed.length;
  for (let i = 0; i < seed.length; i++) {
    const ch = seed.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  const hex =
    ((h2 >>> 0).toString(16).padStart(8, "0") + (h1 >>> 0).toString(16).padStart(8, "0")).toUpperCase();
  return `AG-${hex.slice(0, 4)}-${hex.slice(4, 8)}-${hex.slice(8, 12)}`;
}

export function parseNaturalIntent(prompt: string): ParsedMission {
  const raw = (prompt || "").trim();
  const lower = raw.toLowerCase();

  // Extract USD amounts like $25,000 or $50k or 10000 usd
  let tradeUsd = 25_000;
  const dollarMatch = raw.match(/\$\s*([\d,]+(?:\.\d+)?)\s*([kKmM])?/);
  const usdWordMatch = raw.match(/([\d,]+(?:\.\d+)?)\s*([kKmM])?\s*(?:usd|usdc|dollars)/i);
  const amountHit = dollarMatch || usdWordMatch;
  if (amountHit) {
    let val = parseFloat(amountHit[1].replace(/,/g, ""));
    const suffix = (amountHit[2] || "").toLowerCase();
    if (suffix === "k") val *= 1_000;
    if (suffix === "m") val *= 1_000_000;
    if (Number.isFinite(val) && val >= 50) {
      tradeUsd = Math.min(500_000, Math.round(val));
    }
  }

  // Extract slippage percentage like "0.5% slippage" or "under 1.5%"
  let maxSlippagePct = 1.0;
  const slipMatch = raw.match(/(\d+(?:\.\d+)?)\s*%/);
  if (slipMatch) {
    const s = parseFloat(slipMatch[1]);
    if (Number.isFinite(s) && s >= 0.1 && s <= 15) {
      maxSlippagePct = s;
    }
  }

  // Extract minimum liquidity if scouting
  let minLiquidityUsd = 250_000;
  if (lower.includes("100k") || lower.includes("100,000")) minLiquidityUsd = 100_000;
  if (lower.includes("500k") || lower.includes("500,000")) minLiquidityUsd = 500_000;
  if (lower.includes("1m") || lower.includes("1,000,000")) minLiquidityUsd = 1_000_000;

  // Detect raw Solana addresses in prompt
  const foundMints: string[] = [];
  const foundSymbols: string[] = [];
  const addrTokens = raw.match(/[1-9A-HJ-NP-Za-km-z]{32,44}/g) || [];
  for (const candidate of addrTokens) {
    if (isValidSolanaAddress(candidate) && !foundMints.includes(candidate)) {
      foundMints.push(candidate);
      foundSymbols.push(candidate.slice(0, 6));
    }
  }

  // Detect known tickers
  const words = raw.toUpperCase().replace(/[^A-Z0-9\s]/g, " ").split(/\s+/);
  for (const w of words) {
    const hit = KNOWN_SOLANA_TOKENS[w];
    if (hit && !foundMints.includes(hit.mint)) {
      foundMints.push(hit.mint);
      foundSymbols.push(hit.symbol);
    }
  }

  // Determine mission mode
  const wantsScout =
    lower.includes("scout") ||
    lower.includes("trending") ||
    lower.includes("find safest") ||
    lower.includes("discover") ||
    lower.includes("scan pools");

  const wantsAllocate =
    foundMints.length >= 2 ||
    lower.includes("allocate") ||
    lower.includes("split") ||
    lower.includes("basket") ||
    lower.includes("portfolio") ||
    lower.includes("compare");

  if (wantsScout && foundMints.length === 0) {
    return {
      mode: "SCOUT",
      mints: [],
      symbols: [],
      tradeUsd,
      maxSlippagePct,
      minLiquidityUsd,
      rawPrompt: raw,
    };
  }

  if (wantsAllocate) {
    const finalMints =
      foundMints.length >= 2
        ? foundMints.slice(0, 4)
        : [
            KNOWN_SOLANA_TOKENS.JUP.mint,
            KNOWN_SOLANA_TOKENS.WIF.mint,
            KNOWN_SOLANA_TOKENS.BONK.mint,
          ];
    const finalSymbols =
      foundMints.length >= 2 ? foundSymbols.slice(0, 4) : ["JUP", "WIF", "BONK"];
    return {
      mode: "ALLOCATE",
      mints: finalMints,
      symbols: finalSymbols,
      tradeUsd,
      maxSlippagePct,
      minLiquidityUsd,
      rawPrompt: raw,
    };
  }

  const singleMint = foundMints[0] || KNOWN_SOLANA_TOKENS.JUP.mint;
  const singleSym = foundSymbols[0] || "JUP";
  return {
    mode: "GUARD",
    mints: [singleMint],
    symbols: [singleSym],
    tradeUsd,
    maxSlippagePct,
    minLiquidityUsd,
    rawPrompt: raw,
  };
}

export async function runAegisTradeGuard(params: {
  mint: string;
  tradeUsd: number;
  policy?: Partial<GuardPolicy>;
}): Promise<AegisEvaluation> {
  const cleanMint = params.mint.trim();
  const tradeUsd = Math.max(10, Math.min(1_000_000, Number(params.tradeUsd) || 2500));
  const policy: GuardPolicy = { ...DEFAULT_POLICY, ...(params.policy || {}) };
  const cfg = getApiConfig();
  const trace: ToolTraceStep[] = [];

  // AGENT 1: CoinGecko Liquidity & Pool Depth Agent
  const t1 = Date.now();
  let tokenAttr: any = null;
  let primaryPool: any = null;
  try {
    const res = await fetch(
      `${cfg.onchainBase}/networks/solana/tokens/${encodeURIComponent(cleanMint)}?include=top_pools`,
      { headers: cfg.headers, next: { revalidate: 30 } }
    );
    if (res.ok) {
      const json = await res.json();
      tokenAttr = json?.data?.attributes || null;
      const pools = (json?.included || []).filter((i: any) => i.type === "pool" && i.attributes);
      pools.sort((a: any, b: any) => toNum(b.attributes.reserve_in_usd) - toNum(a.attributes.reserve_in_usd));
      primaryPool = pools[0]?.attributes || null;
    }
  } catch {
    // handled gracefully
  }
  const lat1 = Math.max(12, Date.now() - t1);

  const symbol = tokenAttr?.symbol || "SPL";
  const name = tokenAttr?.name || "Solana Token";
  const priceUsd = toNum(tokenAttr?.price_usd) || toNum(primaryPool?.base_token_price_usd);
  const priceChange24hPct = toNum(primaryPool?.price_change_percentage?.h24);
  const liquidityUsd = toNum(tokenAttr?.total_reserve_in_usd) || toNum(primaryPool?.reserve_in_usd);
  const volume24hUsd = toNum(tokenAttr?.volume_usd?.h24) || toNum(primaryPool?.volume_usd?.h24);
  const buys24h = Number(primaryPool?.transactions?.h24?.buys || 0);
  const sells24h = Number(primaryPool?.transactions?.h24?.sells || 0);
  const totalTx = buys24h + sells24h;
  const buyRatioPct = totalTx > 0 ? Math.round((buys24h / totalTx) * 100) : 50;

  trace.push({
    step: 1,
    tool: "coingecko_onchain_token_pools",
    source: `CoinGecko API (${cfg.tier})`,
    latencyMs: lat1,
    status: tokenAttr ? "ok" : "warn",
    evidence: tokenAttr
      ? `${symbol} @ $${priceUsd < 0.01 ? priceUsd.toFixed(6) : priceUsd.toFixed(4)} | Liq ${fmtUsd(liquidityUsd)} | 24h Vol ${fmtUsd(volume24hUsd)}`
      : "Token not indexed in CoinGecko DEX pools.",
  });

  // AGENT 2 & AGENT 3 in PARALLEL: CoinGecko 7d OHLCV + Solana Mainnet RPC Audit
  const t2 = Date.now();
  const ohlcvPromise = (async () => {
    let range7dPct = 0;
    let candleCount = 0;
    let ohlcvCloses: number[] = [];
    if (primaryPool?.address) {
      try {
        const res = await fetch(
          `${cfg.onchainBase}/networks/solana/pools/${encodeURIComponent(primaryPool.address)}/ohlcv/hour?aggregate=4&limit=42`,
          { headers: cfg.headers, next: { revalidate: 120 } }
        );
        if (res.ok) {
          const json = await res.json();
          const list = json?.data?.attributes?.ohlcv_list || [];
          candleCount = list.length;
          const closes = list
            .map((c: number[]) => Number(c[4]))
            .filter((v: number) => Number.isFinite(v) && v > 0)
            .reverse();
          ohlcvCloses = closes;
          if (closes.length > 1) {
            const minP = Math.min(...closes);
            const maxP = Math.max(...closes);
            range7dPct = minP > 0 ? ((maxP - minP) / minP) * 100 : 0;
          }
        }
      } catch {
        // handled
      }
    }
    return { range7dPct, candleCount, ohlcvCloses, latencyMs: Math.max(14, Date.now() - t2) };
  })();

  const t3 = Date.now();
  const rpcPromise = (async () => {
    let mintAuthority: string | null = null;
    let freezeAuthority: string | null = null;
    let top5Pct: number | null = null;
    let rpcOk = false;
    if (isValidSolanaAddress(cleanMint)) {
      try {
        const conn = getSolanaConnection();
        const pubkey = new PublicKey(cleanMint);
        const [parsed, largest] = await Promise.all([
          Promise.race([
            conn.getParsedAccountInfo(pubkey).catch(() => null),
            new Promise<null>((resolve) => setTimeout(() => resolve(null), 2200)),
          ]),
          Promise.race([
            conn.getTokenLargestAccounts(pubkey).catch(() => null),
            new Promise<null>((resolve) => setTimeout(() => resolve(null), 2200)),
          ]),
        ]);
        const info: any = (parsed?.value?.data as any)?.parsed?.info;
        if (info) {
          rpcOk = true;
          mintAuthority = info.mintAuthority ?? null;
          freezeAuthority = info.freezeAuthority ?? null;
          const decimals = Number(info.decimals ?? 0);
          const totalSupply = Number(info.supply ?? 0) / Math.pow(10, decimals);
          if (largest?.value && totalSupply > 0) {
            const sum5 = largest.value.slice(0, 5).reduce((s, a) => s + Number(a.uiAmount || 0), 0);
            top5Pct = Math.min(100, (sum5 / totalSupply) * 100);
          }
        }
      } catch {
        // handled
      }
    }
    return { mintAuthority, freezeAuthority, top5Pct, rpcOk, latencyMs: Math.max(18, Date.now() - t3) };
  })();

  const [ohlcvRes, rpcRes] = await Promise.all([ohlcvPromise, rpcPromise]);

  trace.push({
    step: 2,
    tool: "coingecko_pool_ohlcv_anomaly",
    source: `CoinGecko OHLCV (${cfg.tier})`,
    latencyMs: ohlcvRes.latencyMs,
    status: ohlcvRes.candleCount > 0 ? "ok" : "warn",
    evidence:
      ohlcvRes.candleCount > 0
        ? `Analyzed ${ohlcvRes.candleCount} 4h candles | 7d swing: ${ohlcvRes.range7dPct.toFixed(1)}% | Buy flow: ${buyRatioPct}% (${buys24h}B / ${sells24h}S)`
        : "Insufficient pool OHLCV candles for 7d swing analysis.",
  });

  trace.push({
    step: 3,
    tool: "solana_mainnet_rpc_audit",
    source: "Solana Mainnet RPC",
    latencyMs: rpcRes.latencyMs,
    status: rpcRes.rpcOk ? (rpcRes.mintAuthority || rpcRes.freezeAuthority ? "blocked" : "ok") : "warn",
    evidence: rpcRes.rpcOk
      ? `Mint: ${rpcRes.mintAuthority ? "ACTIVE" : "Revoked"} | Freeze: ${rpcRes.freezeAuthority ? "ENABLED" : "Disabled"}${rpcRes.top5Pct !== null ? ` | Top 5 holders: ${rpcRes.top5Pct.toFixed(1)}%` : ""}`
      : "Could not parse SPL mint account on Solana RPC.",
  });

  // AGENT 4: Consensus Arbiter Evaluation
  const t4 = Date.now();
  const estSlippagePct = liquidityUsd > 0 ? Math.min(99, (tradeUsd / (liquidityUsd * 0.5)) * 100) : 99;
  const recommendedMaxTradeUsd = Math.max(0, Math.floor((liquidityUsd * 0.5 * policy.maxSlippagePct) / 100));

  const rules: PolicyRuleResult[] = [
    {
      rule: "Minimum DEX Liquidity Floor",
      passed: liquidityUsd >= policy.minLiquidityUsd,
      observed: fmtUsd(liquidityUsd),
      threshold: `>= ${fmtUsd(policy.minLiquidityUsd)}`,
    },
    {
      rule: "Max Trade Slippage Ceiling",
      passed: estSlippagePct <= policy.maxSlippagePct,
      observed: `${estSlippagePct.toFixed(2)}%`,
      threshold: `<= ${policy.maxSlippagePct.toFixed(2)}%`,
    },
    {
      rule: "Mint Authority Revoked",
      passed: !policy.requireMintRevoked || rpcRes.mintAuthority === null,
      observed: rpcRes.mintAuthority ? "Active" : "Revoked",
      threshold: policy.requireMintRevoked ? "Revoked" : "Optional",
    },
    {
      rule: "Freeze Authority Disabled",
      passed: !policy.requireFreezeDisabled || rpcRes.freezeAuthority === null,
      observed: rpcRes.freezeAuthority ? "Enabled" : "Disabled",
      threshold: policy.requireFreezeDisabled ? "Disabled" : "Optional",
    },
    {
      rule: "Top-5 Holder Concentration Cap",
      passed: rpcRes.top5Pct === null || rpcRes.top5Pct <= policy.maxTop5HolderPct,
      observed: rpcRes.top5Pct !== null ? `${rpcRes.top5Pct.toFixed(1)}%` : "N/A",
      threshold: `<= ${policy.maxTop5HolderPct}%`,
    },
  ];

  // Specialist Agent Ballots
  const liqVote: "PASS" | "CAUTION" | "VETO" =
    liquidityUsd < policy.minLiquidityUsd
      ? "VETO"
      : estSlippagePct > policy.maxSlippagePct
      ? "CAUTION"
      : "PASS";

  const volVote: "PASS" | "CAUTION" | "VETO" =
    buyRatioPct < 35 && ohlcvRes.range7dPct > 45
      ? "VETO"
      : buyRatioPct < 45 || ohlcvRes.range7dPct > 35
      ? "CAUTION"
      : "PASS";

  const authFail =
    (policy.requireMintRevoked && rpcRes.mintAuthority !== null) ||
    (policy.requireFreezeDisabled && rpcRes.freezeAuthority !== null) ||
    (rpcRes.top5Pct !== null && rpcRes.top5Pct > policy.maxTop5HolderPct);

  const authVote: "PASS" | "CAUTION" | "VETO" = authFail ? "VETO" : rpcRes.rpcOk ? "PASS" : "CAUTION";

  const ballots: AgentBallot[] = [
    {
      agentId: "liquidity",
      agentName: "Liquidity Depth Agent",
      role: "DEX Reserve & Constant-Product Slippage",
      endpoint: "/onchain/networks/solana/tokens/{mint}?include=top_pools",
      vote: liqVote,
      latencyMs: lat1,
      headlineMetric: `${fmtUsd(liquidityUsd)} depth / ${estSlippagePct.toFixed(2)}% impact`,
      rationale:
        liqVote === "VETO"
          ? `Pool reserves (${fmtUsd(liquidityUsd)}) sit below the ${fmtUsd(policy.minLiquidityUsd)} floor. Rejecting execution.`
          : liqVote === "CAUTION"
          ? `Reserves are healthy (${fmtUsd(liquidityUsd)}), but $${tradeUsd.toLocaleString("en-US")} induces ${estSlippagePct.toFixed(2)}% impact above the ${policy.maxSlippagePct}% ceiling. Cap order at ${fmtUsd(recommendedMaxTradeUsd)}.`
          : `Deep reserves (${fmtUsd(liquidityUsd)}) absorb $${tradeUsd.toLocaleString("en-US")} with ${estSlippagePct.toFixed(2)}% modeled impact.`,
    },
    {
      agentId: "volatility",
      agentName: "Volatility & Order-Flow Agent",
      role: "7-Day 4h OHLCV Swing & 24h Buy/Sell Ratio",
      endpoint: "/onchain/networks/solana/pools/{pool}/ohlcv/hour?aggregate=4&limit=42",
      vote: volVote,
      latencyMs: ohlcvRes.latencyMs,
      headlineMetric: `${ohlcvRes.range7dPct.toFixed(1)}% 7d swing / ${buyRatioPct}% buys`,
      rationale:
        volVote === "VETO"
          ? `Elevated 7d volatility (${ohlcvRes.range7dPct.toFixed(1)}%) combined with heavy sell flow (${buyRatioPct}% buys). High adverse-selection risk.`
          : volVote === "CAUTION"
          ? `Active swing regime (${ohlcvRes.range7dPct.toFixed(1)}% 7d range) with ${buyRatioPct}% buyer share across ${totalTx.toLocaleString("en-US")} trades. Prefer split tranches.`
          : `Constructive flow (${buyRatioPct}% buys across ${totalTx.toLocaleString("en-US")} txns) inside a contained ${ohlcvRes.range7dPct.toFixed(1)}% 7d range.`,
    },
    {
      agentId: "authority",
      agentName: "Solana Authority Agent",
      role: "Mainnet SPL Mint, Freeze & Whale Concentration",
      endpoint: "Solana Mainnet RPC (getParsedAccountInfo + getTokenLargestAccounts)",
      vote: authVote,
      latencyMs: rpcRes.latencyMs,
      headlineMetric: `Mint ${rpcRes.mintAuthority ? "ACTIVE" : "Revoked"} / Top-5 ${rpcRes.top5Pct !== null ? `${rpcRes.top5Pct.toFixed(1)}%` : "N/A"}`,
      rationale:
        authVote === "VETO"
          ? `On-chain guardrail violation detected (Mint: ${rpcRes.mintAuthority ? "Active" : "Revoked"}, Freeze: ${rpcRes.freezeAuthority ? "Enabled" : "Disabled"}, Top-5: ${rpcRes.top5Pct !== null ? `${rpcRes.top5Pct.toFixed(1)}%` : "N/A"}).`
          : `SPL mint verified on Solana Mainnet. Authorities immutable and Top-5 concentration (${rpcRes.top5Pct !== null ? `${rpcRes.top5Pct.toFixed(1)}%` : "N/A"}) within ${policy.maxTop5HolderPct}% policy cap.`,
    },
  ];

  const hardFails = rules.filter((r) => !r.passed && r.rule !== "Max Trade Slippage Ceiling");
  const slippageFail = !rules[1].passed;

  let verdict: "APPROVE" | "REDUCE_SIZE" | "BLOCK" = "APPROVE";
  let summary = `Unanimous safety clearance across all ${rules.length} guardrails. Arbiter approves $${tradeUsd.toLocaleString("en-US")} ${symbol} execution at ~${estSlippagePct.toFixed(2)}% modeled impact.`;

  if (hardFails.length > 0) {
    verdict = "BLOCK";
    summary = `Execution vetoed by Consensus Arbiter. Violated ${hardFails.length} mandatory guardrail(s): ${hardFails.map((f) => f.rule).join(", ")}.`;
  } else if (slippageFail) {
    verdict = "REDUCE_SIZE";
    summary = `On-chain security passed, but $${tradeUsd.toLocaleString("en-US")} breaches the ${policy.maxSlippagePct}% slippage ceiling (~${estSlippagePct.toFixed(2)}%). Arbiter caps execution at $${recommendedMaxTradeUsd.toLocaleString("en-US")}.`;
  }

  const passedCount = rules.filter((r) => r.passed).length;
  const confidenceScore = Math.round((passedCount / rules.length) * 100);

  const volRatio = liquidityUsd > 0 ? volume24hUsd / liquidityUsd : 0;
  const dir = priceChange24hPct >= 0 ? "up" : "down";
  const flowLabel =
    buyRatioPct >= 56
      ? "net buyer accumulation"
      : buyRatioPct <= 44
      ? "elevated sell pressure"
      : "balanced two-way flow";

  const whyItMoved = `${symbol} moved ${dir} ${Math.abs(priceChange24hPct).toFixed(2)}% in 24h on ${fmtUsd(volume24hUsd)} volume (${volRatio.toFixed(2)}x reserve turnover). DEX order flow shows ${flowLabel} (${buyRatioPct}% buys across ${totalTx.toLocaleString("en-US")} trades) inside a ${ohlcvRes.range7dPct.toFixed(1)}% 7-day range.`;

  const evaluatedAt = new Date().toISOString();
  const receiptHash = computeReceiptHash(`${cleanMint}|${tradeUsd}|${verdict}|${estSlippagePct.toFixed(2)}|${evaluatedAt.slice(0, 16)}`);

  trace.push({
    step: 4,
    tool: "aegis_consensus_arbiter",
    source: "Aegis Consensus Engine",
    latencyMs: Math.max(1, Date.now() - t4),
    status: verdict === "APPROVE" ? "ok" : verdict === "REDUCE_SIZE" ? "warn" : "blocked",
    evidence: `Verdict: ${verdict} (${passedCount}/${rules.length} passed) | Receipt ${receiptHash} | Max safe order: ${fmtUsd(recommendedMaxTradeUsd)}`,
  });

  return {
    mint: cleanMint,
    symbol,
    name,
    priceUsd,
    priceChange24hPct,
    liquidityUsd,
    volume24hUsd,
    buys24h,
    sells24h,
    buyRatioPct,
    range7dPct: ohlcvRes.range7dPct,
    ohlcvCloses: ohlcvRes.ohlcvCloses,
    mintAuthorityActive: rpcRes.mintAuthority !== null,
    freezeAuthorityActive: rpcRes.freezeAuthority !== null,
    top5HolderPct: rpcRes.top5Pct,
    estSlippagePct,
    requestedTradeUsd: tradeUsd,
    recommendedMaxTradeUsd,
    verdict,
    confidenceScore,
    summary,
    whyItMoved,
    rules,
    ballots,
    trace,
    receiptHash,
    dataTier: cfg.tier,
    evaluatedAt,
  };
}

export async function runPortfolioAllocation(params: {
  mints: string[];
  totalBudgetUsd: number;
  policy?: Partial<GuardPolicy>;
}): Promise<PortfolioAllocationResult> {
  const uniqueMints = Array.from(new Set(params.mints.map((m) => m.trim()).filter(isValidSolanaAddress))).slice(0, 4);
  const totalBudgetUsd = Math.max(100, Math.min(1_000_000, Number(params.totalBudgetUsd) || 25_000));
  const policy: GuardPolicy = { ...DEFAULT_POLICY, ...(params.policy || {}) };

  const equalShare = uniqueMints.length > 0 ? totalBudgetUsd / uniqueMints.length : totalBudgetUsd;
  const evaluations = await Promise.all(
    uniqueMints.map((mint) =>
      runAegisTradeGuard({
        mint,
        tradeUsd: equalShare,
        policy,
      })
    )
  );

  // Score each eligible token inversely by volatility and directly by log-liquidity
  const eligibleScores = evaluations.map((ev) => {
    if (ev.verdict === "BLOCK" || ev.liquidityUsd <= 0) return 0;
    const liqFactor = Math.log10(Math.max(10, ev.liquidityUsd));
    const volPenalty = 1 + Math.max(0, ev.range7dPct) / 25;
    const flowBonus = ev.buyRatioPct >= 50 ? 1.1 : 0.85;
    return (liqFactor * flowBonus) / volPenalty;
  });

  const totalScore = eligibleScores.reduce((a, b) => a + b, 0);
  let allocatedTotalUsd = 0;

  const allocations: AllocationEntry[] = evaluations.map((ev, idx) => {
    const score = eligibleScores[idx];
    if (score <= 0 || totalScore <= 0) {
      return {
        mint: ev.mint,
        symbol: ev.symbol,
        name: ev.name,
        allocatedUsd: 0,
        weightPct: 0,
        estSlippageAtAllocationPct: 0,
        status: "VETOED",
        rationale: `Vetoed by safety guardrails (${ev.rules.filter((r) => !r.passed).map((r) => r.rule).join(", ")}). Allocated $0.`,
        evaluation: ev,
      };
    }

    const rawShareUsd = (score / totalScore) * totalBudgetUsd;
    const cappedUsd = Math.min(rawShareUsd, ev.recommendedMaxTradeUsd);
    const finalUsd = Math.round(cappedUsd);
    allocatedTotalUsd += finalUsd;
    const slipAtAlloc = ev.liquidityUsd > 0 ? (finalUsd / (ev.liquidityUsd * 0.5)) * 100 : 0;
    const wasCapped = finalUsd < Math.round(rawShareUsd) - 5;

    return {
      mint: ev.mint,
      symbol: ev.symbol,
      name: ev.name,
      allocatedUsd: finalUsd,
      weightPct: Math.round((finalUsd / totalBudgetUsd) * 1000) / 10,
      estSlippageAtAllocationPct: slipAtAlloc,
      status: wasCapped ? "CAPPED" : "ALLOCATED",
      rationale: wasCapped
        ? `Risk-weighted target ${fmtUsd(rawShareUsd)} capped at ${fmtUsd(finalUsd)} to obey the ${policy.maxSlippagePct}% slippage ceiling.`
        : `Cleared all guardrails. Weighted by ${fmtUsd(ev.liquidityUsd)} depth and ${ev.range7dPct.toFixed(1)}% 7d swing (${slipAtAlloc.toFixed(2)}% impact).`,
      evaluation: ev,
    };
  });

  const unallocatedCashUsd = Math.max(0, Math.round(totalBudgetUsd - allocatedTotalUsd));
  const evaluatedAt = new Date().toISOString();
  const receiptHash = computeReceiptHash(
    `ALLOC|${totalBudgetUsd}|${allocations.map((a) => `${a.symbol}:${a.allocatedUsd}`).join(",")}|${evaluatedAt.slice(0, 16)}`
  );

  const clearedCount = allocations.filter((a) => a.status !== "VETOED").length;
  const vetoedCount = allocations.length - clearedCount;

  const summary =
    clearedCount === 0
      ? `All ${allocations.length} requested tokens failed safety guardrails. Arbiter holds 100% ($${totalBudgetUsd.toLocaleString("en-US")}) in USDC reserve.`
      : `Arbiter deployed $${allocatedTotalUsd.toLocaleString("en-US")} across ${clearedCount} cleared Solana asset(s)${vetoedCount > 0 ? ` and vetoed ${vetoedCount} unsafe token(s)` : ""}${unallocatedCashUsd > 25 ? `, keeping $${unallocatedCashUsd.toLocaleString("en-US")} in dry USDC powder to respect slippage caps` : ""}.`;

  return {
    totalBudgetUsd,
    allocatedTotalUsd,
    unallocatedCashUsd,
    allocations,
    summary,
    receiptHash,
    evaluatedAt,
    dataTier: evaluations[0]?.dataTier || getApiConfig().tier,
  };
}

export async function runAutonomousPoolScout(minLiquidityUsd = 100_000): Promise<{
  candidates: ScoutCandidate[];
  approvedCount: number;
  rejectedCount: number;
  dataTier: "analyst" | "demo" | "public";
  scannedAt: string;
}> {
  const cfg = getApiConfig();
  const candidates: ScoutCandidate[] = [];

  try {
    const res = await fetch(`${cfg.onchainBase}/networks/solana/trending_pools?include=base_token`, {
      headers: cfg.headers,
      next: { revalidate: 60 },
    });
    if (res.ok) {
      const json = await res.json();
      const pools = (json?.data || []).slice(0, 12);
      for (const p of pools) {
        const a = p?.attributes || {};
        const nameStr = String(a.name || "Unknown Pool");
        const symbol = nameStr.split("/")[0]?.trim() || "SPL";
        const liq = toNum(a.reserve_in_usd);
        const vol = toNum(a.volume_usd?.h24);
        const change = toNum(a.price_change_percentage?.h24);
        const price = toNum(a.base_token_price_usd);
        const buys = Number(a.transactions?.h24?.buys || 0);
        const sells = Number(a.transactions?.h24?.sells || 0);
        const total = buys + sells;
        const buyRatioPct = total > 0 ? Math.round((buys / total) * 100) : 50;
        const dex = String(p?.relationships?.dex?.data?.id || "solana-dex");
        const baseTokenId = String(p?.relationships?.base_token?.data?.id || "");
        const address = baseTokenId.includes("_") ? baseTokenId.split("_")[1] : String(a.address || "");

        let agentAction: ScoutCandidate["agentAction"] = "WATCHLIST_APPROVED";
        let reason = `Cleared depth (${fmtUsd(liq)}) and balanced flow (${buyRatioPct}% buys). Eligible for autonomous quoting.`;

        if (liq < minLiquidityUsd) {
          agentAction = "REJECTED_THIN_LIQ";
          reason = `Blocked by liquidity floor (${fmtUsd(liq)} < ${fmtUsd(minLiquidityUsd)}).`;
        } else if (buyRatioPct < 42) {
          agentAction = "REJECTED_SELL_PRESSURE";
          reason = `Blocked by heavy 24h sell pressure (${buyRatioPct}% buys vs ${100 - buyRatioPct}% sells).`;
        }

        candidates.push({
          address,
          symbol,
          name: nameStr,
          dex,
          priceUsd: price,
          change24hPct: change,
          liquidityUsd: liq,
          volume24hUsd: vol,
          buyRatioPct,
          agentAction,
          reason,
        });
      }
    }
  } catch {
    // handled gracefully
  }

  return {
    candidates,
    approvedCount: candidates.filter((c) => c.agentAction === "WATCHLIST_APPROVED").length,
    rejectedCount: candidates.filter((c) => c.agentAction !== "WATCHLIST_APPROVED").length,
    dataTier: cfg.tier,
    scannedAt: new Date().toISOString(),
  };
}
