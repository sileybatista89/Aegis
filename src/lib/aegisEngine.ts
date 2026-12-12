import { Connection, PublicKey } from "@solana/web3.js";

const DEFAULT_RPC = "https://api.mainnet-beta.solana.com";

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

export interface AegisEvaluation {
  mint: string;
  symbol: string;
  name: string;
  priceUsd: number;
  priceChange24hPct: number;
  liquidityUsd: number;
  volume24hUsd: number;
  buyRatioPct: number;
  estSlippagePct: number;
  requestedTradeUsd: number;
  recommendedMaxTradeUsd: number;
  verdict: "APPROVE" | "REDUCE_SIZE" | "BLOCK";
  confidenceScore: number;
  summary: string;
  whyItMoved: string;
  rules: PolicyRuleResult[];
  trace: ToolTraceStep[];
  dataTier: "analyst" | "demo" | "public";
  evaluatedAt: string;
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

  // STEP 1: CoinGecko Token + Top Pools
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
    // handled gracefully in trace
  }
  const lat1 = Math.max(1, Date.now() - t1);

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

  // STEP 2: CoinGecko 7d OHLCV Range & Volatility Anomaly Check
  const t2 = Date.now();
  let range7dPct = 0;
  let candleCount = 0;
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
        const closes = list.map((c: number[]) => Number(c[4])).filter((v: number) => Number.isFinite(v) && v > 0);
        if (closes.length > 1) {
          const minP = Math.min(...closes);
          const maxP = Math.max(...closes);
          range7dPct = minP > 0 ? ((maxP - minP) / minP) * 100 : 0;
        }
      }
    } catch {
      // handled gracefully
    }
  }
  const lat2 = Math.max(1, Date.now() - t2);
  trace.push({
    step: 2,
    tool: "coingecko_pool_ohlcv_anomaly",
    source: `CoinGecko OHLCV (${cfg.tier})`,
    latencyMs: lat2,
    status: candleCount > 0 ? "ok" : "warn",
    evidence:
      candleCount > 0
        ? `Analyzed ${candleCount} 4h candles | 7d high-low swing: ${range7dPct.toFixed(1)}% | 24h buy flow: ${buyRatioPct}% (${buys24h}B / ${sells24h}S)`
        : "Insufficient pool OHLCV candles for 7d swing analysis.",
  });

  // STEP 3: Solana Mainnet RPC Authority & Top Holders Audit
  const t3 = Date.now();
  let mintAuthority: string | null = null;
  let freezeAuthority: string | null = null;
  let top5Pct: number | null = null;
  let rpcOk = false;

  if (isValidSolanaAddress(cleanMint)) {
    try {
      const conn = getSolanaConnection();
      const pubkey = new PublicKey(cleanMint);
      const [parsed, largest] = await Promise.all([
        conn.getParsedAccountInfo(pubkey),
        conn.getTokenLargestAccounts(pubkey).catch(() => null),
      ]);
      const info: any = (parsed.value?.data as any)?.parsed?.info;
      if (info) {
        rpcOk = true;
        mintAuthority = info.mintAuthority ?? null;
        freezeAuthority = info.freezeAuthority ?? null;
        const decimals = Number(info.decimals ?? 0);
        const totalSupply = Number(info.supply ?? 0) / Math.pow(10, decimals);
        if (largest?.value && totalSupply > 0) {
          const sum5 = largest.value
            .slice(0, 5)
            .reduce((s, a) => s + Number(a.uiAmount || 0), 0);
          top5Pct = Math.min(100, (sum5 / totalSupply) * 100);
        }
      }
    } catch {
      // handled in trace
    }
  }
  const lat3 = Math.max(1, Date.now() - t3);
  trace.push({
    step: 3,
    tool: "solana_mainnet_rpc_audit",
    source: "Solana Mainnet RPC",
    latencyMs: lat3,
    status: rpcOk ? (mintAuthority || freezeAuthority ? "blocked" : "ok") : "warn",
    evidence: rpcOk
      ? `Mint: ${mintAuthority ? "ACTIVE" : "Revoked"} | Freeze: ${freezeAuthority ? "ENABLED" : "Disabled"}${top5Pct !== null ? ` | Top 5 holders: ${top5Pct.toFixed(1)}%` : ""}`
      : "Could not parse SPL mint account on Solana RPC.",
  });

  // STEP 4: Autonomous Policy Guard Evaluation
  const t4 = Date.now();
  const estSlippagePct = liquidityUsd > 0 ? Math.min(99, (tradeUsd / (liquidityUsd * 0.5)) * 100) : 99;
  const recommendedMaxTradeUsd = Math.max(
    0,
    Math.floor((liquidityUsd * 0.5 * policy.maxSlippagePct) / 100)
  );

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
      passed: !policy.requireMintRevoked || mintAuthority === null,
      observed: mintAuthority ? "Active" : "Revoked",
      threshold: policy.requireMintRevoked ? "Revoked" : "Optional",
    },
    {
      rule: "Freeze Authority Disabled",
      passed: !policy.requireFreezeDisabled || freezeAuthority === null,
      observed: freezeAuthority ? "Enabled" : "Disabled",
      threshold: policy.requireFreezeDisabled ? "Disabled" : "Optional",
    },
    {
      rule: "Top-5 Holder Concentration Cap",
      passed: top5Pct === null || top5Pct <= policy.maxTop5HolderPct,
      observed: top5Pct !== null ? `${top5Pct.toFixed(1)}%` : "N/A",
      threshold: `<= ${policy.maxTop5HolderPct}%`,
    },
  ];

  const hardFails = rules.filter((r) => !r.passed && r.rule !== "Max Trade Slippage Ceiling");
  const slippageFail = !rules[1].passed;

  let verdict: "APPROVE" | "REDUCE_SIZE" | "BLOCK" = "APPROVE";
  let summary = `All ${rules.length} guardrails passed. Agent authorizes $${tradeUsd.toLocaleString("en-US")} ${symbol} execution with ~${estSlippagePct.toFixed(2)}% estimated impact.`;

  if (hardFails.length > 0) {
    verdict = "BLOCK";
    summary = `Trade blocked automatically. ${hardFails.length} mandatory safety guardrail(s) violated (${hardFails.map((f) => f.rule).join(", ")}).`;
  } else if (slippageFail) {
    verdict = "REDUCE_SIZE";
    summary = `Token passes on-chain security checks, but $${tradeUsd.toLocaleString("en-US")} exceeds the ${policy.maxSlippagePct}% slippage cap (~${estSlippagePct.toFixed(2)}%). Agent caps safe order size at $${recommendedMaxTradeUsd.toLocaleString("en-US")}.`;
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

  const whyItMoved = `${symbol} is ${dir} ${Math.abs(priceChange24hPct).toFixed(2)}% over the last 24h on ${fmtUsd(volume24hUsd)} volume (${volRatio.toFixed(2)}x liquidity turnover). Primary DEX transactions show ${flowLabel} (${buyRatioPct}% buys across ${totalTx.toLocaleString("en-US")} trades) inside a ${range7dPct.toFixed(1)}% 7-day price swing.`;

  trace.push({
    step: 4,
    tool: "aegis_policy_guard_decision",
    source: "Aegis Policy Engine",
    latencyMs: Math.max(1, Date.now() - t4),
    status: verdict === "APPROVE" ? "ok" : verdict === "REDUCE_SIZE" ? "warn" : "blocked",
    evidence: `Verdict: ${verdict} (${passedCount}/${rules.length} guardrails passed) | Safe max order: ${fmtUsd(recommendedMaxTradeUsd)}`,
  });

  return {
    mint: cleanMint,
    symbol,
    name,
    priceUsd,
    priceChange24hPct,
    liquidityUsd,
    volume24hUsd,
    buyRatioPct,
    estSlippagePct,
    requestedTradeUsd: tradeUsd,
    recommendedMaxTradeUsd,
    verdict,
    confidenceScore,
    summary,
    whyItMoved,
    rules,
    trace,
    dataTier: cfg.tier,
    evaluatedAt: new Date().toISOString(),
  };
}

export async function runAutonomousPoolScout(minLiquidityUsd = 100_000): Promise<{
  candidates: ScoutCandidate[];
  dataTier: "analyst" | "demo" | "public";
}> {
  const cfg = getApiConfig();
  const candidates: ScoutCandidate[] = [];

  try {
    const res = await fetch(
      `${cfg.onchainBase}/networks/solana/trending_pools?include=base_token&page=1`,
      { headers: cfg.headers, next: { revalidate: 60 } }
    );
    if (res.ok) {
      const json = await res.json();
      const tokenMap = new Map<string, any>();
      for (const item of json?.included || []) {
        if (item.type === "token") tokenMap.set(item.id, item.attributes);
      }
      const seen = new Set<string>();
      for (const pool of json?.data || []) {
        const a = pool.attributes;
        const baseId = pool.relationships?.base_token?.data?.id;
        const tAttr = baseId ? tokenMap.get(baseId) : null;
        const address = tAttr?.address || (baseId ? baseId.replace("solana_", "") : "");
        if (!address || seen.has(address)) continue;
        seen.add(address);

        const liq = toNum(a?.reserve_in_usd);
        const vol = toNum(a?.volume_usd?.h24);
        const buys = Number(a?.transactions?.h24?.buys || 0);
        const sells = Number(a?.transactions?.h24?.sells || 0);
        const buyRatioPct = buys + sells > 0 ? Math.round((buys / (buys + sells)) * 100) : 50;

        let agentAction: ScoutCandidate["agentAction"] = "WATCHLIST_APPROVED";
        let reason = `Clears ${fmtUsd(minLiquidityUsd)} floor with ${buyRatioPct}% buy ratio.`;

        if (liq < minLiquidityUsd) {
          agentAction = "REJECTED_THIN_LIQ";
          reason = `Liquidity ${fmtUsd(liq)} below agent floor (${fmtUsd(minLiquidityUsd)}).`;
        } else if (buyRatioPct < 42) {
          agentAction = "REJECTED_SELL_PRESSURE";
          reason = `Heavy distribution detected (${buyRatioPct}% buys vs ${100 - buyRatioPct}% sells).`;
        }

        candidates.push({
          address,
          symbol: tAttr?.symbol || a?.name?.split("/")?.[0]?.trim() || "SPL",
          name: tAttr?.name || a?.name || "Solana Token",
          dex: pool.relationships?.dex?.data?.id || "Solana DEX",
          priceUsd: toNum(a?.base_token_price_usd),
          change24hPct: toNum(a?.price_change_percentage?.h24),
          liquidityUsd: liq,
          volume24hUsd: vol,
          buyRatioPct,
          agentAction,
          reason,
        });
        if (candidates.length >= 10) break;
      }
    }
  } catch {
    // empty fallback
  }

  return { candidates, dataTier: cfg.tier };
}
