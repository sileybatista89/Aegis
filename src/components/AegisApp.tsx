"use client";

import React, { useCallback, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import { Transaction } from "@solana/web3.js";
import {
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  Play,
  Terminal,
  Copy,
  Check,
  Lock,
  ExternalLink,
  CheckCircle2,
  XCircle,
  Radar,
  Cpu,
} from "lucide-react";
import type { AegisEvaluation, ScoutCandidate } from "@/lib/aegisEngine";

const WalletMultiButton = dynamic(
  () => import("@solana/wallet-adapter-react-ui").then((m) => m.WalletMultiButton),
  { ssr: false }
);

const PRESET_TOKENS = [
  { symbol: "JUP", mint: "JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN" },
  { symbol: "BONK", mint: "DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263" },
  { symbol: "WIF", mint: "EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm" },
  { symbol: "PYTH", mint: "HZ1JovNiVvGrGNiiYvEozEVgZ58xaU3RKwX8eACQBCt3" },
];

function fmtUsd(n: number): string {
  if (!Number.isFinite(n) || n <= 0) return "$0";
  if (n >= 1_000_000_000) return `$${(n / 1_000_000_000).toFixed(2)}B`;
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(2)}M`;
  if (n >= 1_000) return `$${(n / 1_000).toFixed(1)}K`;
  return `$${n.toFixed(2)}`;
}

export function AegisApp() {
  const { publicKey, sendTransaction } = useWallet();
  const { connection } = useConnection();

  const [mint, setMint] = useState(PRESET_TOKENS[0].mint);
  const [tradeUsd, setTradeUsd] = useState(5000);
  const [minLiquidityUsd, setMinLiquidityUsd] = useState(250000);
  const [maxSlippagePct, setMaxSlippagePct] = useState(1.0);
  const [requireMintRevoked, setRequireMintRevoked] = useState(true);
  const [requireFreezeDisabled, setRequireFreezeDisabled] = useState(true);

  const [evaluation, setEvaluation] = useState<AegisEvaluation | null>(null);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [bottomTab, setBottomTab] = useState<"scout" | "mcp">("scout");
  const [scoutRows, setScoutRows] = useState<ScoutCandidate[]>([]);
  const [scoutLoading, setScoutLoading] = useState(false);

  const [mcpOutput, setMcpOutput] = useState<string>("");
  const [mcpLoading, setMcpLoading] = useState(false);
  const [copiedMcp, setCopiedMcp] = useState(false);
  const [copiedBlink, setCopiedBlink] = useState(false);

  const [attestState, setAttestState] = useState<{
    status: "idle" | "signing" | "done" | "error";
    sig?: string;
    msg?: string;
  }>({ status: "idle" });

  const executeGuard = useCallback(
    async (overrideMint?: string, overrideTradeUsd?: number) => {
      const targetMint = (overrideMint ?? mint).trim();
      const targetUsd = overrideTradeUsd ?? tradeUsd;
      if (!targetMint) return;
      setMint(targetMint);
      setRunning(true);
      setError(null);
      setAttestState({ status: "idle" });

      try {
        const res = await fetch("/api/agent/run", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            mode: "guard",
            mint: targetMint,
            tradeUsd: targetUsd,
            policy: {
              minLiquidityUsd,
              maxSlippagePct,
              requireMintRevoked,
              requireFreezeDisabled,
            },
          }),
        });
        const json = await res.json();
        if (!res.ok) {
          setError(json.error || "Agent evaluation failed.");
        } else {
          setEvaluation(json);
        }
      } catch {
        setError("Network error while running Aegis agent.");
      } finally {
        setRunning(false);
      }
    },
    [mint, tradeUsd, minLiquidityUsd, maxSlippagePct, requireMintRevoked, requireFreezeDisabled]
  );

  const executeScout = useCallback(async () => {
    setScoutLoading(true);
    try {
      const res = await fetch("/api/agent/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "scout", minLiquidityUsd }),
      });
      const json = await res.json();
      if (Array.isArray(json.candidates)) setScoutRows(json.candidates);
    } catch {
      // ignore
    } finally {
      setScoutLoading(false);
    }
  }, [minLiquidityUsd]);

  const testMcpRpc = useCallback(async () => {
    setMcpLoading(true);
    try {
      const res = await fetch("/api/mcp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/list" }),
      });
      const json = await res.json();
      setMcpOutput(JSON.stringify(json, null, 2));
    } catch {
      setMcpOutput('{"error": "Failed to reach /api/mcp"}');
    } finally {
      setMcpLoading(false);
    }
  }, []);

  useEffect(() => {
    executeGuard(PRESET_TOKENS[0].mint, 5000);
    executeScout();
    testMcpRpc();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCopyBlink = () => {
    if (!evaluation) return;
    const origin = window.location.origin;
    const actionUrl = `${origin}/api/actions/guard/${evaluation.mint}?tradeUsd=${evaluation.requestedTradeUsd}`;
    const dialUrl = `https://dial.to/?action=solana-action:${encodeURIComponent(actionUrl)}`;
    navigator.clipboard.writeText(dialUrl);
    setCopiedBlink(true);
    setTimeout(() => setCopiedBlink(false), 2000);
  };

  const handleCopyMcpConfig = () => {
    const origin = window.location.origin;
    const cfg = JSON.stringify(
      {
        mcpServers: {
          "aegis-solana-guard": {
            url: `${origin}/api/mcp`,
            transport: "http-jsonrpc",
          },
        },
      },
      null,
      2
    );
    navigator.clipboard.writeText(cfg);
    setCopiedMcp(true);
    setTimeout(() => setCopiedMcp(false), 2000);
  };

  const handleAttestOnChain = async () => {
    if (!evaluation) return;
    if (!publicKey) {
      setAttestState({
        status: "error",
        msg: "Connect Phantom or Solflare in the top right to attest this verdict on Solana.",
      });
      return;
    }
    setAttestState({ status: "signing", msg: "Waiting for wallet signature..." });
    try {
      const res = await fetch(
        `/api/actions/guard/${evaluation.mint}?tradeUsd=${evaluation.requestedTradeUsd}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ account: publicKey.toBase58() }),
        }
      );
      const json = await res.json();
      if (!res.ok || !json.transaction) throw new Error(json.message || "Failed to build tx.");
      const tx = Transaction.from(Buffer.from(json.transaction, "base64"));
      const sig = await sendTransaction(tx, connection);
      setAttestState({ status: "done", sig, msg: "Agent decision attested on Solana mainnet." });
    } catch (err: any) {
      setAttestState({ status: "error", msg: err?.message || "Transaction cancelled." });
    }
  };

  const verdictStyle =
    evaluation?.verdict === "APPROVE"
      ? {
          badge: "bg-[#22c55e]/15 text-[#22c55e] border-[#22c55e]/30",
          label: "APPROVE TRADE",
          Icon: ShieldCheck,
        }
      : evaluation?.verdict === "REDUCE_SIZE"
      ? {
          badge: "bg-[#f59e0b]/15 text-[#f59e0b] border-[#f59e0b]/30",
          label: "REDUCE POSITION SIZE",
          Icon: AlertTriangle,
        }
      : {
          badge: "bg-[#ef4444]/15 text-[#ef4444] border-[#ef4444]/30",
          label: "BLOCK TRADE",
          Icon: ShieldAlert,
        };

  return (
    <div className="min-h-screen flex flex-col bg-[#090b0e] text-[#f5f6f8]">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[#1d2129] bg-[#090b0e]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-2.5 sm:px-6">
          <div className="flex items-center gap-3">
            <img src="/icon.svg" alt="Aegis" className="h-7 w-7 rounded-md" />
            <div>
              <span className="text-[16px] font-bold tracking-[-0.03em] text-white">Aegis</span>
              <span className="ml-2.5 hidden sm:inline text-xs text-[#7a808c]">
                Autonomous Solana Trade Price-Guard Agent &amp; MCP Server
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden md:inline-flex items-center gap-1.5 rounded-md border border-[#232833] bg-[#14181f] px-2.5 py-1 font-mono text-[11px] text-[#86efac]">
              <Cpu className="h-3.5 w-3.5" />
              MCP Live: /api/mcp
            </span>
            <WalletMultiButton />
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 space-y-5">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* LEFT 4 COLS: Programmable Agent Mandate & Guardrails */}
          <section className="lg:col-span-4 rounded-xl border border-[#20242c] bg-[#111419] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h1 className="text-sm font-semibold text-white">Agent Guardrail Policy</h1>
              <span className="font-mono text-[11px] text-[#7a808c]">Autonomous rules</span>
            </div>

            <div className="space-y-2">
              <label className="text-xs text-[#8a8f98]">Target Solana token mint</label>
              <input
                type="text"
                value={mint}
                onChange={(e) => setMint(e.target.value)}
                className="w-full rounded-lg border border-[#242933] bg-[#161a21] px-3 py-2 font-mono text-xs text-white focus:border-[#4b5260] focus:outline-none"
              />
              <div className="flex flex-wrap gap-1.5">
                {PRESET_TOKENS.map((t) => (
                  <button
                    key={t.mint}
                    type="button"
                    onClick={() => executeGuard(t.mint, tradeUsd)}
                    className={`rounded px-2.5 py-1 text-xs font-medium border transition ${
                      mint === t.mint
                        ? "border-[#f5f6f8]/40 bg-[#222731] text-white"
                        : "border-[#20242c] bg-[#14181f] text-[#8a8f98] hover:text-white"
                    }`}
                  >
                    {t.symbol}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-[#8a8f98]">Trade size (USD)</label>
                <input
                  type="number"
                  min={50}
                  max={500000}
                  step={500}
                  value={tradeUsd}
                  onChange={(e) => setTradeUsd(Number(e.target.value))}
                  className="mt-1 w-full rounded-lg border border-[#242933] bg-[#161a21] px-3 py-2 font-mono text-xs text-white focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs text-[#8a8f98]">Max slippage (%)</label>
                <input
                  type="number"
                  min={0.1}
                  max={10}
                  step={0.1}
                  value={maxSlippagePct}
                  onChange={(e) => setMaxSlippagePct(Number(e.target.value))}
                  className="mt-1 w-full rounded-lg border border-[#242933] bg-[#161a21] px-3 py-2 font-mono text-xs text-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="text-xs text-[#8a8f98]">Min pool liquidity floor (USD)</label>
              <input
                type="number"
                min={10000}
                max={10000000}
                step={50000}
                value={minLiquidityUsd}
                onChange={(e) => setMinLiquidityUsd(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-[#242933] bg-[#161a21] px-3 py-2 font-mono text-xs text-white focus:outline-none"
              />
            </div>

            <div className="space-y-2 pt-1">
              <label className="flex items-center justify-between rounded-lg border border-[#1f242d] bg-[#151920] px-3 py-2 text-xs cursor-pointer">
                <span className="text-[#d1d5db]">Require Mint Authority revoked</span>
                <input
                  type="checkbox"
                  checked={requireMintRevoked}
                  onChange={(e) => setRequireMintRevoked(e.target.checked)}
                  className="accent-[#22c55e]"
                />
              </label>
              <label className="flex items-center justify-between rounded-lg border border-[#1f242d] bg-[#151920] px-3 py-2 text-xs cursor-pointer">
                <span className="text-[#d1d5db]">Require Freeze Authority disabled</span>
                <input
                  type="checkbox"
                  checked={requireFreezeDisabled}
                  onChange={(e) => setRequireFreezeDisabled(e.target.checked)}
                  className="accent-[#22c55e]"
                />
              </label>
            </div>

            <button
              type="button"
              onClick={() => executeGuard()}
              disabled={running}
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#f5f6f8] px-4 py-2.5 text-xs font-semibold text-[#090b0e] hover:bg-white disabled:opacity-60 transition"
            >
              <Play className="h-3.5 w-3.5" />
              {running ? "Running tool trace..." : "Execute Trade Price-Guard"}
            </button>

            {error && (
              <div className="rounded-lg border border-[#ef4444]/30 bg-[#ef4444]/10 p-3 text-xs text-[#fca5a5]">
                {error}
              </div>
            )}
          </section>

          {/* RIGHT 8 COLS: Live Autonomous Verdict + Step-by-Step Tool Trace + Rules */}
          <section className="lg:col-span-8 space-y-5">
            {evaluation && (
              <motion.div
                key={`${evaluation.mint}-${evaluation.evaluatedAt}`}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25 }}
                className="space-y-5"
              >
                {/* Decision Banner */}
                <div className="overflow-hidden rounded-xl border border-[#20242c] bg-[#111419]">
                  <div className="flex flex-wrap items-start justify-between gap-4 p-5 border-b border-[#1d2129]">
                    <div className="space-y-2 max-w-2xl">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-mono text-xs font-bold ${verdictStyle.badge}`}
                        >
                          <verdictStyle.Icon className="h-3.5 w-3.5" />
                          {verdictStyle.label}
                        </span>
                        <span className="text-base font-bold text-white">
                          {evaluation.name} ({evaluation.symbol})
                        </span>
                        <span className="font-mono text-xs text-[#8a8f98] tabular-nums">
                          Order ${evaluation.requestedTradeUsd.toLocaleString("en-US")} | Est. Slip{" "}
                          {evaluation.estSlippagePct.toFixed(2)}%
                        </span>
                      </div>

                      <p className="text-sm text-[#e5e7eb] leading-relaxed">{evaluation.summary}</p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={handleAttestOnChain}
                        disabled={attestState.status === "signing"}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#f5f6f8] px-3.5 py-2 text-xs font-semibold text-[#090b0e] hover:bg-white transition"
                      >
                        <Lock className="h-3.5 w-3.5" />
                        {attestState.status === "signing" ? "Signing..." : "Attest on Solana"}
                      </button>
                      <button
                        type="button"
                        onClick={handleCopyBlink}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#2a2f39] bg-[#181c22] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#21262e] transition"
                      >
                        {copiedBlink ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-[#22c55e]" />
                            Blink copied
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5 text-[#8a8f98]" />
                            Share Blink
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {attestState.status !== "idle" && (
                    <div
                      className={`px-5 py-2.5 text-xs border-b border-[#1d2129] flex items-center justify-between ${
                        attestState.status === "done"
                          ? "bg-[#22c55e]/10 text-[#86efac]"
                          : attestState.status === "error"
                          ? "bg-[#ef4444]/10 text-[#fca5a5]"
                          : "bg-[#181c22] text-[#d1d5db]"
                      }`}
                    >
                      <span>{attestState.msg}</span>
                      {attestState.sig && (
                        <a
                          href={`https://solscan.io/tx/${attestState.sig}`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 underline font-semibold text-white"
                        >
                          Solscan <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  )}

                  {/* "Why Did It Move?" Traceable Synthesis */}
                  <div className="bg-[#14181f] px-5 py-3.5 border-b border-[#1d2129]">
                    <div className="text-[11px] font-mono uppercase text-[#38bdf8] mb-1">
                      Why did {evaluation.symbol} move? (CoinGecko grounded synthesis)
                    </div>
                    <p className="text-xs text-[#c7cdd6] leading-relaxed">{evaluation.whyItMoved}</p>
                  </div>

                  {/* Step-by-Step Traceable Tool Execution Log */}
                  <div className="p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-2 text-xs font-semibold text-white">
                        <Terminal className="h-3.5 w-3.5 text-[#22c55e]" />
                        Traceable Autonomous Tool Execution Log
                      </span>
                      <span className="font-mono text-[11px] text-[#7a808c]">
                        Safe max order: {fmtUsd(evaluation.recommendedMaxTradeUsd)}
                      </span>
                    </div>

                    <div className="space-y-2 font-mono text-xs">
                      {evaluation.trace.map((step) => (
                        <div
                          key={step.step}
                          className="rounded-lg border border-[#1f242d] bg-[#0e1116] px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                        >
                          <div className="space-y-0.5">
                            <div className="flex items-center gap-2">
                              <span className="text-[#7a808c]">0{step.step}</span>
                              <span className="font-semibold text-[#38bdf8]">{step.tool}()</span>
                              <span className="text-[11px] text-[#7a808c]">[{step.source}]</span>
                            </div>
                            <div className="text-[11.5px] text-[#d1d5db]">{step.evidence}</div>
                          </div>
                          <span
                            className={`shrink-0 rounded px-2 py-0.5 text-[11px] ${
                              step.status === "ok"
                                ? "bg-[#22c55e]/10 text-[#22c55e]"
                                : step.status === "warn"
                                ? "bg-[#f59e0b]/10 text-[#f59e0b]"
                                : "bg-[#ef4444]/10 text-[#ef4444]"
                            }`}
                          >
                            {step.latencyMs}ms
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Guardrail Rule Verification Matrix */}
                <div className="overflow-hidden rounded-xl border border-[#20242c] bg-[#111419]">
                  <div className="px-5 py-3 border-b border-[#1d2129] flex items-center justify-between">
                    <span className="text-xs font-semibold text-white">
                      Policy Guardrail Audit ({evaluation.confidenceScore}/100 compliance)
                    </span>
                    <span className="font-mono text-[11px] text-[#7a808c]">
                      CoinGecko ({evaluation.dataTier}) + Solana RPC
                    </span>
                  </div>
                  <div className="divide-y divide-[#1a1e26]">
                    {evaluation.rules.map((r) => (
                      <div
                        key={r.rule}
                        className="px-5 py-3 flex items-center justify-between gap-4 text-xs"
                      >
                        <div className="flex items-center gap-2.5">
                          {r.passed ? (
                            <CheckCircle2 className="h-4 w-4 text-[#22c55e] shrink-0" />
                          ) : (
                            <XCircle className="h-4 w-4 text-[#ef4444] shrink-0" />
                          )}
                          <span className="text-[#e5e7eb] font-medium">{r.rule}</span>
                        </div>
                        <div className="font-mono tabular-nums flex items-center gap-3">
                          <span className={r.passed ? "text-[#22c55e]" : "text-[#ef4444]"}>
                            {r.observed}
                          </span>
                          <span className="text-[#7a808c]">req {r.threshold}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </section>
        </div>

        {/* BOTTOM WORKSPACE: Autonomous Pool Scout + Live MCP JSON-RPC Console */}
        <section className="overflow-hidden rounded-xl border border-[#20242c] bg-[#111419]">
          <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-b border-[#1d2129]">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setBottomTab("scout")}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-medium transition ${
                  bottomTab === "scout" ? "bg-[#222731] text-white" : "text-[#8a8f98] hover:text-white"
                }`}
              >
                <Radar className="h-3.5 w-3.5" />
                Autonomous Pool Scout ({scoutRows.length})
              </button>
              <button
                type="button"
                onClick={() => setBottomTab("mcp")}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-medium transition ${
                  bottomTab === "mcp" ? "bg-[#222731] text-white" : "text-[#8a8f98] hover:text-white"
                }`}
              >
                <Terminal className="h-3.5 w-3.5" />
                Live MCP JSON-RPC Server (/api/mcp)
              </button>
            </div>

            {bottomTab === "scout" ? (
              <button
                type="button"
                onClick={executeScout}
                disabled={scoutLoading}
                className="rounded-lg border border-[#2a2f39] bg-[#181c22] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#21262e] transition"
              >
                {scoutLoading ? "Scanning..." : "Re-scan trending pools"}
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyMcpConfig}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#2a2f39] bg-[#181c22] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#21262e] transition"
                >
                  {copiedMcp ? <Check className="h-3.5 w-3.5 text-[#22c55e]" /> : <Copy className="h-3.5 w-3.5" />}
                  {copiedMcp ? "MCP config copied" : "Copy Claude / Cursor MCP config"}
                </button>
                <button
                  type="button"
                  onClick={testMcpRpc}
                  disabled={mcpLoading}
                  className="rounded-lg bg-[#f5f6f8] px-3 py-1.5 text-xs font-semibold text-[#090b0e] hover:bg-white transition"
                >
                  {mcpLoading ? "Calling..." : "Call tools/list"}
                </button>
              </div>
            )}
          </div>

          {bottomTab === "scout" ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#1d2129] text-[#7a808c]">
                  <tr>
                    <th className="px-5 py-3 font-medium">Token</th>
                    <th className="px-5 py-3 font-medium">Liquidity</th>
                    <th className="px-5 py-3 font-medium">24h Volume</th>
                    <th className="px-5 py-3 font-medium">Buy Ratio</th>
                    <th className="px-5 py-3 font-medium">Agent Filter Decision</th>
                    <th className="px-5 py-3 font-medium text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1a1e26] font-mono tabular-nums">
                  {scoutRows.map((c) => (
                    <tr key={c.address} className="hover:bg-[#161a21]">
                      <td className="px-5 py-3 font-sans">
                        <div className="font-semibold text-white">{c.symbol}</div>
                        <div className="text-[11px] text-[#7a808c]">{c.name}</div>
                      </td>
                      <td className="px-5 py-3 text-[#d1d5db]">{fmtUsd(c.liquidityUsd)}</td>
                      <td className="px-5 py-3 text-white">{fmtUsd(c.volume24hUsd)}</td>
                      <td className="px-5 py-3 text-[#38bdf8]">{c.buyRatioPct}% buys</td>
                      <td className="px-5 py-3 font-sans">
                        <span
                          className={`inline-flex rounded px-2 py-0.5 text-[11px] font-medium ${
                            c.agentAction === "WATCHLIST_APPROVED"
                              ? "bg-[#22c55e]/10 text-[#22c55e]"
                              : "bg-[#ef4444]/10 text-[#ef4444]"
                          }`}
                        >
                          {c.agentAction}
                        </span>
                        <div className="text-[11px] text-[#7a808c] mt-0.5">{c.reason}</div>
                      </td>
                      <td className="px-5 py-3 text-right font-sans">
                        <button
                          type="button"
                          onClick={() => {
                            executeGuard(c.address, tradeUsd);
                            window.scrollTo({ top: 0, behavior: "smooth" });
                          }}
                          className="text-xs font-medium text-white hover:underline"
                        >
                          Run guard
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-5">
              <pre className="max-h-80 overflow-auto rounded-lg border border-[#1f242d] bg-[#0b0d12] p-4 font-mono text-xs text-[#93c5fd]">
                {mcpOutput || "Click 'Call tools/list' to inspect live MCP JSON-RPC 2.0 response."}
              </pre>
            </div>
          )}
        </section>
      </main>

      <footer className="mt-10 border-t border-[#1d2129]">
        <div className="mx-auto flex max-w-7xl flex-col sm:flex-row items-center justify-between gap-3 px-4 py-4 sm:px-6 text-xs text-[#7a808c]">
          <div>
            Live token reserves, OHLCV volatility, buy/sell flow, and trending Solana pools powered by{" "}
            <a
              href="https://www.coingecko.com/en/api"
              target="_blank"
              rel="noreferrer"
              className="text-[#d1d5db] underline underline-offset-2 hover:text-white"
            >
              CoinGecko API
            </a>
            . Mint/freeze audits and on-chain guard attestations via Solana Mainnet RPC.
          </div>
          <div>Aegis MCP Agent</div>
        </div>
      </footer>
    </div>
  );
}
