"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import { PublicKey, Transaction, TransactionInstruction } from "@solana/web3.js";
import type {
  AegisEvaluation,
  AgentBallot,
  AllocationEntry,
  GuardPolicy,
  PortfolioAllocationResult,
  ScoutCandidate,
} from "@/lib/aegisEngine";

const MEMO_PROGRAM_ID = new PublicKey("MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr");

export const MARQUEE_TOKENS = [
  { symbol: "SOL", name: "Solana", mint: "So11111111111111111111111111111111111111112", color: "#14F195" },
  { symbol: "JUP", name: "Jupiter", mint: "JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN", color: "#C7F284" },
  { symbol: "WIF", name: "dogwifhat", mint: "EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm", color: "#F59E0B" },
  { symbol: "BONK", name: "Bonk", mint: "DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263", color: "#FB923C" },
  { symbol: "RAY", name: "Raydium", mint: "4k3Dyjzvzp8eMZWUXbBCjEvwSkkk59S5iCNLY3QrkX6R", color: "#38BDF8" },
  { symbol: "ORCA", name: "Orca", mint: "orcaEKTdK7LKz57vaAYr9QeNsVEPfiu6QeMU1kektZE", color: "#FACC15" },
  { symbol: "PYTH", name: "Pyth Network", mint: "HZ1JovNiVvGrGNiiYvEozEVgZ58xaU3RKwX8eACQBCt3", color: "#A78BFA" },
  { symbol: "JTO", name: "Jito", mint: "jtojtomepa8beP8AuQc6eXt5FriJwfFMwQx2v2f9mCL", color: "#34D399" },
  { symbol: "RENDER", name: "Render", mint: "rndrizKT3MK1iimdxRdWabcF7Zg7AR5T4nud4EkHBof", color: "#F43F5E" },
  { symbol: "POPCAT", name: "Popcat", mint: "7GCihgDB8fe6KNjn2MYtkzZcRjQy3t9GHdC8uHYmW2hr", color: "#10B981" },
];

export const PRESET_MISSIONS = [
  {
    label: "Allocate $25K across JUP, WIF, BONK",
    prompt: "Allocate $25,000 safely across JUP, WIF, and BONK under 1% slippage",
    tag: "Allocator",
  },
  {
    label: "Audit $50K WIF swap under 1% slip",
    prompt: "Should my agent buy $50,000 of WIF right now under 1% slippage?",
    tag: "Stress Guard",
  },
  {
    label: "Audit $15K JUP + 24h move brief",
    prompt: "Audit $15,000 swap into JUP and explain 24h move",
    tag: "Move Brief",
  },
  {
    label: "Scout trending pools > $250K depth",
    prompt: "Scout safest trending Solana pools over $250K liquidity",
    tag: "Pool Scout",
  },
];

export const MCP_PRESETS = [
  {
    tool: "solana_trade_price_guard",
    payload: {
      jsonrpc: "2.0",
      id: 1,
      method: "tools/call",
      params: {
        name: "solana_trade_price_guard",
        arguments: {
          mint: "EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm",
          tradeUsd: 50000,
          maxSlippagePct: 1.0,
        },
      },
    },
  },
  {
    tool: "solana_allocate_portfolio",
    payload: {
      jsonrpc: "2.0",
      id: 2,
      method: "tools/call",
      params: {
        name: "solana_allocate_portfolio",
        arguments: {
          mints: [
            "JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN",
            "EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm",
            "DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263",
          ],
          totalBudgetUsd: 25000,
          maxSlippagePct: 1.0,
        },
      },
    },
  },
  {
    tool: "solana_explain_price_move",
    payload: {
      jsonrpc: "2.0",
      id: 3,
      method: "tools/call",
      params: {
        name: "solana_explain_price_move",
        arguments: { mint: "JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN" },
      },
    },
  },
  {
    tool: "solana_scout_safe_pools",
    payload: {
      jsonrpc: "2.0",
      id: 4,
      method: "tools/call",
      params: {
        name: "solana_scout_safe_pools",
        arguments: { minLiquidityUsd: 250000 },
      },
    },
  },
];

export function fmtUsd(n: number): string {
  if (!Number.isFinite(n) || n <= 0) return "$0";
  if (n >= 1_000_000_000) return `$${(n / 1_000_000_000).toFixed(2)}B`;
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(2)}M`;
  if (n >= 1_000) return `$${(n / 1_000).toFixed(1)}K`;
  return `$${n.toFixed(2)}`;
}

export function fmtPrice(n: number): string {
  if (!Number.isFinite(n) || n <= 0) return "$0.00";
  if (n < 0.001) return `$${n.toFixed(6)}`;
  if (n < 1) return `$${n.toFixed(4)}`;
  return `$${n.toFixed(2)}`;
}

function recomputeEvaluation(base: AegisEvaluation, tradeUsd: number, policy: GuardPolicy): AegisEvaluation {
  const estSlippagePct = base.liquidityUsd > 0 ? Math.min(99, (tradeUsd / (base.liquidityUsd * 0.5)) * 100) : 99;
  const recommendedMaxTradeUsd = Math.max(0, Math.floor((base.liquidityUsd * 0.5 * policy.maxSlippagePct) / 100));

  const rules = [
    {
      rule: "Minimum DEX Liquidity Floor",
      passed: base.liquidityUsd >= policy.minLiquidityUsd,
      observed: fmtUsd(base.liquidityUsd),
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
      passed: !policy.requireMintRevoked || !base.mintAuthorityActive,
      observed: base.mintAuthorityActive ? "Active" : "Revoked",
      threshold: policy.requireMintRevoked ? "Revoked" : "Optional",
    },
    {
      rule: "Freeze Authority Disabled",
      passed: !policy.requireFreezeDisabled || !base.freezeAuthorityActive,
      observed: base.freezeAuthorityActive ? "Enabled" : "Disabled",
      threshold: policy.requireFreezeDisabled ? "Disabled" : "Optional",
    },
    {
      rule: "Top-5 Holder Concentration Cap",
      passed: base.top5HolderPct === null || base.top5HolderPct <= policy.maxTop5HolderPct,
      observed: base.top5HolderPct !== null ? `${base.top5HolderPct.toFixed(1)}%` : "N/A",
      threshold: `<= ${policy.maxTop5HolderPct}%`,
    },
  ];

  const liqVote: "PASS" | "CAUTION" | "VETO" =
    base.liquidityUsd < policy.minLiquidityUsd
      ? "VETO"
      : estSlippagePct > policy.maxSlippagePct
      ? "CAUTION"
      : "PASS";
  const volVote: "PASS" | "CAUTION" | "VETO" =
    base.buyRatioPct < 35 && base.range7dPct > 45
      ? "VETO"
      : base.buyRatioPct < 45 || base.range7dPct > 35
      ? "CAUTION"
      : "PASS";
  const authFail =
    (policy.requireMintRevoked && base.mintAuthorityActive) ||
    (policy.requireFreezeDisabled && base.freezeAuthorityActive) ||
    (base.top5HolderPct !== null && base.top5HolderPct > policy.maxTop5HolderPct);
  const authVote: "PASS" | "CAUTION" | "VETO" = authFail ? "VETO" : "PASS";

  const ballots: AgentBallot[] = [
    {
      ...base.ballots[0],
      vote: liqVote,
      headlineMetric: `${fmtUsd(base.liquidityUsd)} depth / ${estSlippagePct.toFixed(2)}% impact`,
      rationale:
        liqVote === "VETO"
          ? `Pool reserves (${fmtUsd(base.liquidityUsd)}) sit below the ${fmtUsd(policy.minLiquidityUsd)} floor.`
          : liqVote === "CAUTION"
          ? `$${tradeUsd.toLocaleString("en-US")} induces ${estSlippagePct.toFixed(2)}% impact above the ${policy.maxSlippagePct.toFixed(2)}% ceiling. Cap at ${fmtUsd(recommendedMaxTradeUsd)}.`
          : `Deep reserves (${fmtUsd(base.liquidityUsd)}) absorb $${tradeUsd.toLocaleString("en-US")} at ${estSlippagePct.toFixed(2)}% impact.`,
    },
    { ...base.ballots[1], vote: volVote },
    {
      ...base.ballots[2],
      vote: authVote,
      rationale:
        authVote === "VETO"
          ? `On-chain guardrail violation detected on Solana Mainnet SPL account.`
          : `SPL mint verified immutable on Solana Mainnet within ${policy.maxTop5HolderPct}% whale cap.`,
    },
  ];

  const hardFails = rules.filter((r) => !r.passed && r.rule !== "Max Trade Slippage Ceiling");
  const slippageFail = !rules[1].passed;
  let verdict: "APPROVE" | "REDUCE_SIZE" | "BLOCK" = "APPROVE";
  let summary = `Unanimous safety clearance across all ${rules.length} guardrails. Arbiter approves $${tradeUsd.toLocaleString("en-US")} ${base.symbol} execution at ~${estSlippagePct.toFixed(2)}% impact.`;
  if (hardFails.length > 0) {
    verdict = "BLOCK";
    summary = `Execution vetoed by Arbiter. Violated ${hardFails.length} mandatory guardrail(s): ${hardFails.map((f) => f.rule).join(", ")}.`;
  } else if (slippageFail) {
    verdict = "REDUCE_SIZE";
    summary = `On-chain checks passed, but $${tradeUsd.toLocaleString("en-US")} breaches the ${policy.maxSlippagePct.toFixed(2)}% slippage ceiling (~${estSlippagePct.toFixed(2)}%). Safe order cap: $${recommendedMaxTradeUsd.toLocaleString("en-US")}.`;
  }

  return {
    ...base,
    requestedTradeUsd: tradeUsd,
    estSlippagePct,
    recommendedMaxTradeUsd,
    verdict,
    confidenceScore: Math.round((rules.filter((r) => r.passed).length / rules.length) * 100),
    summary,
    rules,
    ballots,
  };
}

function recomputeAllocation(
  base: PortfolioAllocationResult,
  totalBudgetUsd: number,
  policy: GuardPolicy
): PortfolioAllocationResult {
  const equalShare = base.allocations.length > 0 ? totalBudgetUsd / base.allocations.length : totalBudgetUsd;
  const evals = base.allocations.map((entry) => recomputeEvaluation(entry.evaluation, equalShare, policy));
  const scores = evals.map((ev) => {
    if (ev.verdict === "BLOCK" || ev.liquidityUsd <= 0) return 0;
    return (Math.log10(Math.max(10, ev.liquidityUsd)) * (ev.buyRatioPct >= 50 ? 1.1 : 0.85)) / (1 + Math.max(0, ev.range7dPct) / 25);
  });
  const totalScore = scores.reduce((a, b) => a + b, 0);
  let allocatedTotalUsd = 0;

  const allocations: AllocationEntry[] = evals.map((ev, idx) => {
    const score = scores[idx];
    if (score <= 0 || totalScore <= 0) {
      return {
        mint: ev.mint,
        symbol: ev.symbol,
        name: ev.name,
        allocatedUsd: 0,
        weightPct: 0,
        estSlippageAtAllocationPct: 0,
        status: "VETOED",
        rationale: `Vetoed by safety guardrails. Allocated $0.`,
        evaluation: ev,
      };
    }
    const rawShareUsd = (score / totalScore) * totalBudgetUsd;
    const finalUsd = Math.round(Math.min(rawShareUsd, ev.recommendedMaxTradeUsd));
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
        ? `Target ${fmtUsd(rawShareUsd)} capped at ${fmtUsd(finalUsd)} for ${policy.maxSlippagePct.toFixed(2)}% max slippage.`
        : `Cleared all guardrails. Weighted by ${fmtUsd(ev.liquidityUsd)} depth and ${ev.range7dPct.toFixed(1)}% 7d swing.`,
      evaluation: recomputeEvaluation(ev, Math.max(100, finalUsd), policy),
    };
  });

  const unallocatedCashUsd = Math.max(0, Math.round(totalBudgetUsd - allocatedTotalUsd));
  const clearedCount = allocations.filter((a) => a.status !== "VETOED").length;
  return {
    ...base,
    totalBudgetUsd,
    allocatedTotalUsd,
    unallocatedCashUsd,
    allocations,
    summary: `Arbiter deployed $${allocatedTotalUsd.toLocaleString("en-US")} across ${clearedCount} cleared Solana asset(s)${unallocatedCashUsd > 25 ? `, protecting $${unallocatedCashUsd.toLocaleString("en-US")} in USDC reserve` : ""}.`,
  };
}

export function useAegisLive() {
  const { connection } = useConnection();
  const { publicKey, sendTransaction } = useWallet();

  const [prompt, setPrompt] = useState(PRESET_MISSIONS[0].prompt);
  const [mode, setMode] = useState<"ALLOCATE" | "GUARD" | "SCOUT">("ALLOCATE");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [rawEval, setRawEval] = useState<AegisEvaluation | null>(null);
  const [rawAlloc, setRawAlloc] = useState<PortfolioAllocationResult | null>(null);
  const [scoutData, setScoutData] = useState<{
    candidates: ScoutCandidate[];
    approvedCount: number;
    rejectedCount: number;
    dataTier: string;
    scannedAt: string;
  } | null>(null);

  const [selectedBasketIdx, setSelectedBasketIdx] = useState(0);
  const [budgetUsd, setBudgetUsd] = useState(25000);
  const [maxSlippagePct, setMaxSlippagePct] = useState(1.0);
  const [maxTop5Pct, setMaxTop5Pct] = useState(55);
  const [strictAuthorities, setStrictAuthorities] = useState(true);

  const [attestStatus, setAttestStatus] = useState<string | null>(null);

  const [selectedMcpIdx, setSelectedMcpIdx] = useState(0);
  const [mcpLoading, setMcpLoading] = useState(false);
  const [mcpLatency, setMcpLatency] = useState<number | null>(null);
  const [mcpResponse, setMcpResponse] = useState<string>("");

  const activePolicy: GuardPolicy = useMemo(
    () => ({
      minLiquidityUsd: 250_000,
      maxSlippagePct,
      requireMintRevoked: strictAuthorities,
      requireFreezeDisabled: strictAuthorities,
      maxTop5HolderPct: maxTop5Pct,
    }),
    [maxSlippagePct, maxTop5Pct, strictAuthorities]
  );

  const liveAllocation = useMemo(
    () => (rawAlloc ? recomputeAllocation(rawAlloc, budgetUsd, activePolicy) : null),
    [rawAlloc, budgetUsd, activePolicy]
  );

  const liveEval = useMemo(() => {
    if (mode === "ALLOCATE" && liveAllocation && liveAllocation.allocations.length > 0) {
      const idx = Math.min(selectedBasketIdx, liveAllocation.allocations.length - 1);
      return liveAllocation.allocations[idx].evaluation;
    }
    return rawEval ? recomputeEvaluation(rawEval, budgetUsd, activePolicy) : null;
  }, [mode, liveAllocation, selectedBasketIdx, rawEval, budgetUsd, activePolicy]);

  const executeMission = useCallback(
    async (
      customPrompt?: string,
      extra?: { forceMode?: "GUARD" | "ALLOCATE" | "SCOUT"; mint?: string; tradeUsd?: number }
    ) => {
      const targetPrompt = (customPrompt ?? prompt).trim();
      if (!targetPrompt && !extra?.mint) return;
      setLoading(true);
      setErrorMsg(null);
      setAttestStatus(null);
      try {
        const res = await fetch("/api/agent/orchestrate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            prompt: targetPrompt,
            forceMode: extra?.forceMode,
            mint: extra?.mint,
            tradeUsd: extra?.tradeUsd,
            policy: {
              maxTop5HolderPct: maxTop5Pct,
              requireMintRevoked: strictAuthorities,
              requireFreezeDisabled: strictAuthorities,
            },
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Orchestration failed");
        setMode(data.mode);
        if (data.parsed?.tradeUsd) setBudgetUsd(data.parsed.tradeUsd);
        if (data.policy?.maxSlippagePct) setMaxSlippagePct(data.policy.maxSlippagePct);
        if (data.mode === "ALLOCATE" && data.allocation) {
          setRawAlloc(data.allocation);
          setRawEval(data.primaryEvaluation || data.allocation.allocations?.[0]?.evaluation || null);
          setSelectedBasketIdx(0);
        } else if (data.mode === "GUARD" && data.evaluation) {
          setRawEval(data.evaluation);
          setRawAlloc(null);
        } else if (data.mode === "SCOUT" && data.scout) {
          setScoutData(data.scout);
        }
      } catch (e: any) {
        setErrorMsg(e?.message || "Agent execution failed.");
      } finally {
        setLoading(false);
      }
    },
    [prompt, maxTop5Pct, strictAuthorities]
  );

  useEffect(() => {
    executeMission(PRESET_MISSIONS[0].prompt);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAttestOnChain = async () => {
    if (!liveEval) return;
    const memoText =
      mode === "ALLOCATE" && liveAllocation
        ? `AEGIS|${liveAllocation.receiptHash}|DEPLOYED:$${liveAllocation.allocatedTotalUsd}`
        : `AEGIS|${liveEval.receiptHash}|${liveEval.symbol}|${liveEval.verdict}`;
    if (!publicKey || !sendTransaction) {
      const blinkUrl = `${window.location.origin}/api/actions/guard/${liveEval.mint}?tradeUsd=${liveEval.requestedTradeUsd}`;
      await navigator.clipboard?.writeText(blinkUrl);
      setAttestStatus("Copied live Solana Blink Attestation URL to clipboard.");
      return;
    }
    try {
      setAttestStatus("Requesting Solana Mainnet Memo signature...");
      const tx = new Transaction().add(
        new TransactionInstruction({
          keys: [{ pubkey: publicKey, isSigner: true, isWritable: true }],
          programId: MEMO_PROGRAM_ID,
          data: Buffer.from(memoText, "utf-8"),
        })
      );
      const sig = await sendTransaction(tx, connection);
      setAttestStatus(`Attested on Solana Mainnet (${sig.slice(0, 12)}...).`);
    } catch (e: any) {
      setAttestStatus(e?.message || "Signature cancelled.");
    }
  };

  const runLiveMcp = async (idx = selectedMcpIdx) => {
    setMcpLoading(true);
    setMcpResponse("");
    const t0 = performance.now();
    try {
      const res = await fetch("/api/mcp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(MCP_PRESETS[idx].payload),
      });
      const json = await res.json();
      setMcpLatency(Math.round(performance.now() - t0));
      setMcpResponse(JSON.stringify(json, null, 2));
    } catch (err: any) {
      setMcpLatency(Math.round(performance.now() - t0));
      setMcpResponse(JSON.stringify({ error: err?.message || "MCP error" }, null, 2));
    } finally {
      setMcpLoading(false);
    }
  };

  return {
    prompt,
    setPrompt,
    mode,
    loading,
    errorMsg,
    liveEval,
    liveAllocation,
    scoutData,
    selectedBasketIdx,
    setSelectedBasketIdx,
    budgetUsd,
    setBudgetUsd,
    maxSlippagePct,
    setMaxSlippagePct,
    maxTop5Pct,
    setMaxTop5Pct,
    strictAuthorities,
    setStrictAuthorities,
    attestStatus,
    handleAttestOnChain,
    executeMission,
    selectedMcpIdx,
    setSelectedMcpIdx,
    mcpLoading,
    mcpLatency,
    mcpResponse,
    runLiveMcp,
    publicKey,
  };
}
