"use client";

import React from "react";
import { WalletMultiButton } from "@solana/wallet-adapter-react-ui";
import {
  useAegisLive,
  MARQUEE_TOKENS,
  PRESET_MISSIONS,
  MCP_PRESETS,
  fmtUsd,
  fmtPrice,
} from "@/lib/useAegisLive";

function CurveSpark({
  data,
  color = "#2B7A0B",
  w = 104,
  h = 30,
}: {
  data: number[];
  color?: string;
  w?: number;
  h?: number;
}) {
  if (!data || data.length < 2) return null;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const span = max - min || 1;
  const pts = data
    .map((v, i) => `${((i / (data.length - 1)) * w).toFixed(1)},${(h - 4 - ((v - min) / span) * (h - 8)).toFixed(1)}`)
    .join(" ");
  const lastY = h - 4 - ((data[data.length - 1] - min) / span) * (h - 8);
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="overflow-visible">
      <polyline fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" points={pts} />
      <circle cx={w} cy={lastY} r="3.5" fill={color} />
    </svg>
  );
}

export function Proto1Upmind() {
  const a = useAegisLive();
  const marqueeList = [...MARQUEE_TOKENS, ...MARQUEE_TOKENS];

  return (
    <div className="min-h-screen bg-[#0A1306] text-white selection:bg-[#B8FF2E] selection:text-[#091305]">
      {/* HERO: BOTANICAL ACID-LIME GLASS LIGHT WAVES */}
      <section className="relative overflow-hidden bg-[#0A1306] pb-16">
        <img
          src="/images/upmind-hero.jpg"
          alt=""
          className="animate-aura pointer-events-none absolute inset-0 h-full w-full object-cover opacity-80"
        />
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(10,19,6,0.34) 0%, rgba(10,19,6,0.52) 56%, rgba(10,19,6,0.99) 100%)",
          }}
        />

        {/* Top Navigation */}
        <header className="relative z-20 mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#B8FF2E] font-display text-base font-bold text-[#091305] shadow-[0_0_24px_rgba(184,255,46,0.5)]">
              A
            </div>
            <div>
              <span className="font-display text-xl font-bold tracking-tight">Aegis</span>
              <span className="ml-2.5 hidden rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5 font-mono text-[11px] text-[#B8FF2E] backdrop-blur-md sm:inline-block">
                5-Agent Consensus
              </span>
            </div>
          </div>

          <nav className="hidden items-center gap-8 text-sm font-medium text-white/80 md:flex">
            <a href="#telemetry-band" className="transition-colors hover:text-[#B8FF2E]">
              Live Assets
            </a>
            <a href="#consensus-desk" className="transition-colors hover:text-[#B8FF2E]">
              Consensus Lab
            </a>
            <a href="#mcp-band" className="transition-colors hover:text-[#B8FF2E]">
              MCP Server
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <a
              href="/api/mcp"
              target="_blank"
              rel="noreferrer"
              className="hidden rounded-full border border-white/20 bg-white/10 px-3.5 py-2 font-mono text-xs font-semibold text-white/90 backdrop-blur-md transition-colors hover:border-[#B8FF2E] hover:text-[#B8FF2E] lg:inline-block"
            >
              /api/mcp
            </a>
            <WalletMultiButton />
          </div>
        </header>

        {/* Center Hero Stage with Floating Glass Agent Pills positioned cleanly clear of the input */}
        <div className="relative z-10 mx-auto max-w-6xl px-6 pb-6 pt-10 text-center">
          <div className="animate-float-1 pointer-events-none absolute left-4 top-2 hidden items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-medium backdrop-blur-md xl:flex">
            <span className="h-2.5 w-2.5 rounded-full bg-[#B8FF2E] shadow-[0_0_10px_#B8FF2E]" />
            <span>CoinGecko Onchain Pools</span>
          </div>
          <div className="animate-float-2 pointer-events-none absolute right-4 top-4 hidden items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-medium backdrop-blur-md xl:flex">
            <span className="h-2.5 w-2.5 rounded-full bg-[#38BDF8] shadow-[0_0_10px_#38BDF8]" />
            <span>7-Day 4h OHLCV Volatility</span>
          </div>
          <div className="animate-float-3 pointer-events-none absolute left-6 top-44 hidden items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-medium backdrop-blur-md xl:flex">
            <span className="h-2.5 w-2.5 rounded-full bg-[#34D399] shadow-[0_0_10px_#34D399]" />
            <span>Solana Mainnet RPC</span>
          </div>
          <div className="animate-float-4 pointer-events-none absolute right-6 top-44 hidden items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-medium backdrop-blur-md xl:flex">
            <span className="h-2.5 w-2.5 rounded-full bg-[#F472B6] shadow-[0_0_10px_#F472B6]" />
            <span>Live MCP JSON-RPC 2.0</span>
          </div>

          <h1 className="animate-enter mx-auto max-w-3xl font-display text-4xl font-bold leading-[1.06] tracking-tight text-white sm:text-6xl">
            Clear liquidity. Live consensus.{" "}
            <span className="text-[#B8FF2E]">Zero blind swaps.</span>
          </h1>
          <p className="animate-enter mx-auto mt-5 max-w-2xl text-base text-white/75 sm:text-lg">
            Five autonomous Solana agents verify CoinGecko DEX depth, 7-day volatility, and Mainnet authority locks in parallel before a single dollar executes.
          </p>

          {/* Frosted Glass Natural-Language Command Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              a.executeMission(a.prompt);
            }}
            className="animate-enter mx-auto mt-9 flex max-w-3xl flex-col gap-2 rounded-full border border-white/20 bg-[#0B1608]/85 p-2 shadow-[0_24px_64px_rgba(0,0,0,0.5)] backdrop-blur-xl sm:flex-row"
          >
            <input
              type="text"
              value={a.prompt}
              onChange={(e) => a.setPrompt(e.target.value)}
              placeholder='Try "Allocate $25,000 safely across JUP, WIF, and BONK"'
              className="flex-1 bg-transparent px-5 py-3 text-sm font-medium text-white placeholder-white/45 outline-none sm:text-base"
            />
            <button
              type="submit"
              disabled={a.loading}
              className="rounded-full bg-[#B8FF2E] px-7 py-3 font-display text-sm font-bold text-[#091305] shadow-[0_0_28px_rgba(184,255,46,0.45)] transition-transform hover:scale-[1.02] disabled:opacity-50"
            >
              {a.loading ? "Debating..." : "Run Consensus"}
            </button>
          </form>

          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {PRESET_MISSIONS.map((m) => (
              <button
                key={m.label}
                type="button"
                onClick={() => {
                  a.setPrompt(m.prompt);
                  a.executeMission(m.prompt);
                }}
                className="rounded-full border px-4 py-1.5 text-xs font-medium backdrop-blur-md transition-all"
                style={{
                  borderColor: a.prompt === m.prompt ? "#B8FF2E" : "rgba(255,255,255,0.16)",
                  backgroundColor: a.prompt === m.prompt ? "rgba(184,255,46,0.16)" : "rgba(255,255,255,0.08)",
                  color: a.prompt === m.prompt ? "#B8FF2E" : "rgba(255,255,255,0.9)",
                }}
              >
                {m.label}
              </button>
            ))}
          </div>

          {a.errorMsg && (
            <div className="mx-auto mt-4 max-w-2xl rounded-2xl border border-rose-400/40 bg-rose-950/60 px-4 py-2.5 text-xs text-rose-200">
              {a.errorMsg}
            </div>
          )}
        </div>
      </section>

      {/* DEEP BOTANICAL METRICS & INFINITE WHITE TOKEN PILL MARQUEE */}
      <section id="telemetry-band" className="border-t border-white/10 bg-[#0B1507] py-14">
        <div className="mx-auto max-w-7xl px-6">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <span className="text-xs font-semibold text-[#B8FF2E]">Live Mainnet Consensus</span>
              <p className="mt-2 text-sm leading-relaxed text-white/60">
                Powered by real-time CoinGecko Onchain DEX reserves, 4-hour OHLCV candles, and Solana Mainnet RPC account checks. Click any token pill below to audit it live.
              </p>
              {a.liveEval && (
                <div className="mt-4 inline-block rounded-full border border-white/15 bg-white/5 px-3.5 py-1 font-mono text-[11px] text-[#D8F999]">
                  Receipt {a.mode === "ALLOCATE" && a.liveAllocation ? a.liveAllocation.receiptHash : a.liveEval.receiptHash}
                </div>
              )}
            </div>

            <div className="lg:col-span-8">
              <h2 className="font-display text-2xl font-semibold leading-snug text-[#D8F999] sm:text-3xl">
                {a.mode === "ALLOCATE" && a.liveAllocation
                  ? a.liveAllocation.summary
                  : a.mode === "SCOUT" && a.scoutData
                  ? `Autonomous Pool Scout scanned ${a.scoutData.candidates.length} live trending Solana pools: ${a.scoutData.approvedCount} cleared liquidity and buy-flow guardrails.`
                  : a.liveEval?.summary || "Querying CoinGecko Onchain API and Solana Mainnet RPC..."}
              </h2>

              <div className="mt-8 grid grid-cols-3 gap-6 border-t border-white/10 pt-6">
                <div>
                  <div className="font-display text-3xl font-bold text-[#B8FF2E] sm:text-4xl">
                    {a.liveEval ? `${a.liveEval.confidenceScore}%` : "..."}
                  </div>
                  <div className="mt-1 text-xs text-white/60">Guardrail safety score</div>
                </div>
                <div>
                  <div className="font-display text-3xl font-bold text-[#B8FF2E] sm:text-4xl">
                    {a.mode === "ALLOCATE" && a.liveAllocation
                      ? fmtUsd(a.liveAllocation.allocatedTotalUsd)
                      : a.liveEval
                      ? fmtUsd(a.liveEval.recommendedMaxTradeUsd)
                      : "..."}
                  </div>
                  <div className="mt-1 text-xs text-white/60">Safe capital authorized</div>
                </div>
                <div>
                  <div className="font-display text-3xl font-bold text-[#B8FF2E] sm:text-4xl">
                    {a.liveEval ? `${a.liveEval.estSlippagePct.toFixed(2)}%` : "..."}
                  </div>
                  <div className="mt-1 text-xs text-white/60">Modeled DEX impact</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* INFINITE SCROLLING WHITE TOKEN PILL RIBBON */}
        <div className="mt-12 overflow-hidden py-2">
          <div className="animate-marquee flex gap-4">
            {marqueeList.map((tok, i) => (
              <button
                key={`${tok.symbol}-${i}`}
                type="button"
                onClick={() => {
                  const p = `Audit $25,000 swap into ${tok.symbol} under 1% slippage`;
                  a.setPrompt(p);
                  a.executeMission(p, { forceMode: "GUARD", mint: tok.mint, tradeUsd: 25000 });
                }}
                className="group flex shrink-0 items-center gap-3 rounded-2xl bg-white px-6 py-4 text-[#0C140A] shadow-lg transition-transform hover:-translate-y-1 hover:bg-[#B8FF2E]"
              >
                <span
                  className="flex h-8 w-8 items-center justify-center rounded-full font-display text-xs font-bold text-[#091305]"
                  style={{ backgroundColor: tok.color }}
                >
                  {tok.symbol.slice(0, 2)}
                </span>
                <div className="text-left">
                  <div className="font-display text-base font-bold leading-none">{tok.name}</div>
                  <div className="mt-0.5 font-mono text-[11px] text-[#4C5C48]">{tok.symbol} on Solana</div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* BRIGHT ALABASTER EDITORIAL WORKBENCH (COUNTERFACTUAL LAB + ALLOCATION + VERDICT CARD + MCP) */}
      <section id="consensus-desk" className="bg-[#F6F8F5] py-16 text-[#0C140A]">
        <div className="mx-auto max-w-7xl px-6">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            {/* LEFT 7 COLS */}
            <div className="lg:col-span-7">
              <span className="text-xs font-semibold text-[#2E5E1A]">Interactive Counterfactual Lab</span>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl">
                Stress-test every guardrail in real time.
              </h2>
              <p className="mt-2 text-sm text-[#4A5847]">
                Move any slider below to recalculate agent ballots, safe position sizes, and USDC reserve protection instantaneously against live CoinGecko pool depth.
              </p>

              {/* Full 4-Control Dark Botanical Slider Instrument */}
              <div className="mt-6 grid grid-cols-1 gap-5 rounded-3xl bg-[#0D1809] p-6 text-white sm:grid-cols-2">
                <div>
                  <div className="flex justify-between text-xs font-medium text-white/75">
                    <span>Order / Portfolio Budget</span>
                    <span className="font-mono font-bold text-[#B8FF2E]">
                      ${a.budgetUsd.toLocaleString("en-US")}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={1000}
                    max={250000}
                    step={1000}
                    value={a.budgetUsd}
                    onChange={(e) => a.setBudgetUsd(Number(e.target.value))}
                    className="lime-slider mt-3 w-full"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-xs font-medium text-white/75">
                    <span>Max Slippage Ceiling</span>
                    <span className="font-mono font-bold text-[#B8FF2E]">{a.maxSlippagePct.toFixed(2)}%</span>
                  </div>
                  <input
                    type="range"
                    min={0.25}
                    max={5.0}
                    step={0.25}
                    value={a.maxSlippagePct}
                    onChange={(e) => a.setMaxSlippagePct(Number(e.target.value))}
                    className="lime-slider mt-3 w-full"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-xs font-medium text-white/75">
                    <span>Max Top-5 Whale Cap</span>
                    <span className="font-mono font-bold text-[#B8FF2E]">{a.maxTop5Pct}%</span>
                  </div>
                  <input
                    type="range"
                    min={15}
                    max={80}
                    step={5}
                    value={a.maxTop5Pct}
                    onChange={(e) => a.setMaxTop5Pct(Number(e.target.value))}
                    className="lime-slider mt-3 w-full"
                  />
                </div>
                <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5">
                  <div>
                    <div className="text-xs font-semibold">Strict SPL Authorities</div>
                    <div className="text-[11px] text-white/55">Veto active mint or freeze</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => a.setStrictAuthorities((v) => !v)}
                    className="rounded-full px-3 py-1 font-mono text-[11px] font-bold"
                    style={{
                      backgroundColor: a.strictAuthorities ? "#B8FF2E" : "rgba(255,255,255,0.12)",
                      color: a.strictAuthorities ? "#091305" : "#FFFFFF",
                    }}
                  >
                    {a.strictAuthorities ? "ENFORCED" : "OFF"}
                  </button>
                </div>
              </div>

              {/* MODE-ADAPTIVE LEDGER: ALLOCATE / GUARD / SCOUT */}
              <div id="allocation-band" className="mt-6 space-y-3">
                {a.mode === "ALLOCATE" && a.liveAllocation && (
                  <>
                    {/* Proportional Capital Split Bar */}
                    <div className="overflow-hidden rounded-2xl border border-[#DCE4D8] bg-white p-4 shadow-sm">
                      <div className="mb-2.5 flex items-center justify-between text-xs font-semibold text-[#2E5E1A]">
                        <span>Autonomous Risk-Weighted Allocation (${a.liveAllocation.totalBudgetUsd.toLocaleString("en-US")})</span>
                        <span className="font-mono text-[#4A5847]">
                          USDC Reserve: ${a.liveAllocation.unallocatedCashUsd.toLocaleString("en-US")}
                        </span>
                      </div>
                      <div className="flex h-9 w-full overflow-hidden rounded-xl border border-[#0D1809]">
                        {a.liveAllocation.allocations.map((entry, idx) => {
                          if (entry.weightPct <= 0) return null;
                          const bgCols = ["#0D1809", "#2B7A0B", "#4D9A1E", "#65A30D"];
                          return (
                            <button
                              key={entry.mint}
                              type="button"
                              onClick={() => a.setSelectedBasketIdx(idx)}
                              style={{
                                width: `${entry.weightPct}%`,
                                backgroundColor: bgCols[idx % bgCols.length],
                              }}
                              className="flex items-center justify-center overflow-hidden font-mono text-xs font-bold text-[#B8FF2E] transition-opacity hover:opacity-90"
                            >
                              {entry.weightPct >= 11 ? `${entry.symbol} ${entry.weightPct}%` : entry.weightPct >= 7 ? entry.symbol : ""}
                            </button>
                          );
                        })}
                        {a.liveAllocation.unallocatedCashUsd > 25 && (
                          <div
                            style={{
                              width: `${Math.round((a.liveAllocation.unallocatedCashUsd / a.liveAllocation.totalBudgetUsd) * 100)}%`,
                            }}
                            className="flex items-center justify-center bg-[#E7EFE3] font-mono text-xs font-semibold text-[#253023]"
                          >
                            USDC Safe Reserve
                          </div>
                        )}
                      </div>
                    </div>

                    {a.liveAllocation.allocations.map((entry, idx) => (
                      <div
                        key={entry.mint}
                        onClick={() => a.setSelectedBasketIdx(idx)}
                        className="flex cursor-pointer flex-wrap items-center justify-between gap-4 rounded-2xl border bg-white p-5 shadow-sm transition-all hover:-translate-y-0.5"
                        style={{
                          borderColor: idx === a.selectedBasketIdx ? "#0D1809" : "#DCE4D8",
                          borderWidth: idx === a.selectedBasketIdx ? "2px" : "1px",
                        }}
                      >
                        <div className="max-w-md">
                          <div className="flex items-center gap-2.5">
                            <span className="font-display text-lg font-bold">{entry.symbol}</span>
                            <span className="text-xs text-[#5A6857]">{entry.name}</span>
                            <span
                              className="rounded-full px-2.5 py-0.5 font-mono text-[11px] font-bold"
                              style={{
                                backgroundColor:
                                  entry.status === "VETOED"
                                    ? "#FEE2E2"
                                    : entry.status === "CAPPED"
                                    ? "#FEF3C7"
                                    : "#E9FCD0",
                                color:
                                  entry.status === "VETOED"
                                    ? "#B91C1C"
                                    : entry.status === "CAPPED"
                                    ? "#92400E"
                                    : "#225408",
                              }}
                            >
                              {entry.status}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-[#5A6857]">{entry.rationale}</p>
                        </div>
                        <div className="flex items-center gap-5">
                          <CurveSpark data={entry.evaluation.ohlcvCloses} color="#2B7A0B" w={92} h={28} />
                          <div className="text-right font-mono">
                            <div className="text-lg font-bold">${entry.allocatedUsd.toLocaleString("en-US")}</div>
                            <div className="text-xs text-[#5A6857]">
                              {entry.weightPct}% | {entry.estSlippageAtAllocationPct.toFixed(2)}% slip
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </>
                )}

                {a.mode === "GUARD" && a.liveEval && (
                  <div className="rounded-2xl border border-[#DCE4D8] bg-white p-6 shadow-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#2E5E1A]">
                        Grounded 24h Move Synthesis ({a.liveEval.symbol})
                      </span>
                      <span className="font-mono text-xs font-semibold text-[#4A5847]">
                        24h: {a.liveEval.priceChange24hPct >= 0 ? "+" : ""}
                        {a.liveEval.priceChange24hPct.toFixed(2)}%
                      </span>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-[#253023]">{a.liveEval.whyItMoved}</p>
                    <div className="mt-4 divide-y divide-[#EDF1EB]">
                      {a.liveEval.rules.map((r) => (
                        <div key={r.rule} className="flex items-center justify-between py-2.5 text-sm">
                          <div>
                            <span className="font-medium">{r.rule}</span>
                            <span className="ml-2 font-mono text-xs text-[#6B7A68]">{r.threshold}</span>
                          </div>
                          <div className="flex items-center gap-3 font-mono text-xs">
                            <span className="font-semibold">{r.observed}</span>
                            <span
                              className="rounded-full px-2.5 py-0.5 font-bold"
                              style={{
                                backgroundColor: r.passed ? "#E9FCD0" : "#FEE2E2",
                                color: r.passed ? "#225408" : "#B91C1C",
                              }}
                            >
                              {r.passed ? "PASS" : "FAIL"}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {a.mode === "SCOUT" && a.scoutData && (
                  <div className="overflow-hidden rounded-2xl border border-[#DCE4D8] bg-white shadow-sm">
                    <div className="flex items-center justify-between border-b border-[#EDF1EB] px-5 py-3.5">
                      <span className="font-display text-sm font-bold">Live Trending Solana Pools (CoinGecko)</span>
                      <span className="font-mono text-xs text-[#2E5E1A]">
                        {a.scoutData.approvedCount} Approved / {a.scoutData.rejectedCount} Rejected
                      </span>
                    </div>
                    <div className="divide-y divide-[#EDF1EB]">
                      {a.scoutData.candidates.slice(0, 8).map((c) => (
                        <div key={`${c.address}-${c.name}`} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-display text-sm font-bold">{c.name}</span>
                              <span className="font-mono text-[11px] text-[#6B7A68]">{c.dex}</span>
                              <span
                                className="rounded-full px-2 py-0.5 font-mono text-[10px] font-bold"
                                style={{
                                  backgroundColor: c.agentAction === "WATCHLIST_APPROVED" ? "#E9FCD0" : "#FEE2E2",
                                  color: c.agentAction === "WATCHLIST_APPROVED" ? "#225408" : "#B91C1C",
                                }}
                              >
                                {c.agentAction === "WATCHLIST_APPROVED" ? "APPROVED" : "REJECTED"}
                              </span>
                            </div>
                            <p className="mt-0.5 text-xs text-[#5A6857]">{c.reason}</p>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="font-mono text-xs font-bold">{fmtUsd(c.liquidityUsd)}</span>
                            {c.address && (
                              <button
                                type="button"
                                onClick={() => {
                                  const p = `Audit $15,000 swap into ${c.symbol}`;
                                  a.setPrompt(p);
                                  a.executeMission(p, { forceMode: "GUARD", mint: c.address, tradeUsd: 15000 });
                                }}
                                className="rounded-full bg-[#0D1809] px-3.5 py-1 text-xs font-semibold text-[#B8FF2E] hover:opacity-90"
                              >
                                Audit Live
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* RIGHT 5 COLS: SIGNATURE DARK-BOTANICAL ACID-LIME ARBITER VERDICT CARD */}
            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-[28px] border-2 border-[#0D1809] bg-[#0D1809] text-white shadow-2xl">
                <div className="bg-[#EAF2E3] px-6 py-4 text-[#0D1809]">
                  <div className="flex items-center justify-between">
                    <span className="font-display text-lg font-bold">Arbiter Consensus</span>
                    <span className="font-mono text-xs font-semibold">
                      {a.liveEval ? `${a.liveEval.symbol} ${fmtPrice(a.liveEval.priceUsd)}` : "..."}
                    </span>
                  </div>
                </div>

                <div className="p-6">
                  <div className="flex items-baseline justify-between gap-2">
                    <div className="font-display text-5xl font-bold tracking-tight text-[#B8FF2E]">
                      {a.mode === "ALLOCATE" && a.liveAllocation
                        ? `$${a.liveAllocation.allocatedTotalUsd.toLocaleString("en-US")}`
                        : a.liveEval
                        ? `$${a.liveEval.recommendedMaxTradeUsd.toLocaleString("en-US")}`
                        : "$0"}
                    </div>
                    <span
                      className="rounded-full px-3 py-1 font-mono text-xs font-bold"
                      style={{
                        backgroundColor:
                          a.liveEval?.verdict === "BLOCK"
                            ? "rgba(244,63,94,0.25)"
                            : a.liveEval?.verdict === "REDUCE_SIZE" && a.mode === "GUARD"
                            ? "rgba(251,191,36,0.22)"
                            : "rgba(184,255,46,0.2)",
                        color:
                          a.liveEval?.verdict === "BLOCK"
                            ? "#FDA4AF"
                            : a.liveEval?.verdict === "REDUCE_SIZE" && a.mode === "GUARD"
                            ? "#FCD34D"
                            : "#B8FF2E",
                      }}
                    >
                      {a.mode === "ALLOCATE" ? "ALLOCATION READY" : a.liveEval?.verdict || "STANDBY"}
                    </span>
                  </div>

                  <div className="mt-1.5 text-xs text-white/60">
                    {a.mode === "ALLOCATE" && a.liveAllocation
                      ? `Safe deployed capital ($${a.liveAllocation.unallocatedCashUsd.toLocaleString("en-US")} protected in USDC reserve)`
                      : `Max safe order cap for ${a.maxSlippagePct.toFixed(2)}% slippage ceiling`}
                  </div>

                  {/* Specialist Agent Ballot Stack */}
                  <div className="mt-6 space-y-2.5">
                    {(a.liveEval?.ballots || []).map((b) => (
                      <div
                        key={b.agentId}
                        className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3.5 transition-colors hover:border-[#B8FF2E]/40"
                      >
                        <div className="flex items-center justify-between">
                          <div className="text-xs font-semibold text-white">{b.agentName}</div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-[10px] text-white/45">{b.latencyMs}ms</span>
                            <span
                              className="rounded-full px-2.5 py-0.5 font-mono text-[11px] font-bold"
                              style={{
                                backgroundColor:
                                  b.vote === "PASS"
                                    ? "rgba(184,255,46,0.18)"
                                    : b.vote === "CAUTION"
                                    ? "rgba(251,191,36,0.2)"
                                    : "rgba(244,63,94,0.22)",
                                color:
                                  b.vote === "PASS" ? "#B8FF2E" : b.vote === "CAUTION" ? "#FCD34D" : "#FDA4AF",
                              }}
                            >
                              {b.vote}
                            </span>
                          </div>
                        </div>
                        <div className="mt-1 font-mono text-[11px] text-[#D8F999]">{b.headlineMetric}</div>
                        <div className="mt-1 text-[11px] leading-snug text-white/55">{b.rationale}</div>
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={a.handleAttestOnChain}
                    className="mt-6 w-full rounded-full bg-[#B8FF2E] py-3.5 font-display text-sm font-bold text-[#091305] shadow-[0_0_24px_rgba(184,255,46,0.3)] transition-transform hover:scale-[1.01]"
                  >
                    {a.publicKey ? "Sign Solana Mainnet Memo Attestation" : "Copy Solana Blink Attestation URL"}
                  </button>
                  {a.attestStatus && (
                    <p className="mt-2.5 text-center font-mono text-xs text-[#B8FF2E]">{a.attestStatus}</p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* LIVE INTERACTIVE MCP JSON-RPC 2.0 PLAYGROUND */}
          <div id="mcp-band" className="mt-12 rounded-3xl border border-[#DCE4D8] bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-xl font-bold">Live MCP Server Playground (JSON-RPC 2.0)</h3>
                <p className="text-xs text-[#5A6857]">
                  Plug Claude Desktop, Cursor, or LangGraph straight into /api/mcp, or invoke any of the 4 live tools below.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {MCP_PRESETS.map((p, i) => (
                  <button
                    key={p.tool}
                    type="button"
                    onClick={() => a.setSelectedMcpIdx(i)}
                    className="rounded-full px-3.5 py-1.5 font-mono text-xs font-semibold transition-colors"
                    style={{
                      backgroundColor: a.selectedMcpIdx === i ? "#0D1809" : "#EFF3EC",
                      color: a.selectedMcpIdx === i ? "#B8FF2E" : "#253023",
                    }}
                  >
                    {p.tool}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => a.runLiveMcp(a.selectedMcpIdx)}
                  disabled={a.mcpLoading}
                  className="rounded-full bg-[#B8FF2E] px-5 py-1.5 font-display text-xs font-bold text-[#091305] shadow-sm transition-transform hover:scale-[1.02]"
                >
                  {a.mcpLoading ? "Calling /api/mcp..." : "Send live POST /api/mcp"}
                </button>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
              <div>
                <div className="mb-1.5 flex justify-between font-mono text-[11px] text-[#5A6857]">
                  <span>Request (POST /api/mcp)</span>
                  <span>JSON-RPC 2.0</span>
                </div>
                <pre className="max-h-56 overflow-auto rounded-2xl bg-[#F0F4EE] p-4 font-mono text-xs text-[#1B2A17]">
                  {JSON.stringify(MCP_PRESETS[a.selectedMcpIdx].payload, null, 2)}
                </pre>
              </div>
              <div>
                <div className="mb-1.5 flex justify-between font-mono text-[11px] text-[#5A6857]">
                  <span>Live Server Response</span>
                  <span className="font-semibold text-[#2E5E1A]">
                    {a.mcpLatency !== null ? `HTTP 200 in ${a.mcpLatency}ms` : "Ready to invoke"}
                  </span>
                </div>
                <pre className="max-h-56 overflow-auto rounded-2xl bg-[#0D1809] p-4 font-mono text-xs text-[#D8F999]">
                  {a.mcpResponse ||
                    `// Click "Send live POST /api/mcp" to execute ${MCP_PRESETS[a.selectedMcpIdx].tool} against live CoinGecko + Solana Mainnet RPC.`}
                </pre>
              </div>
            </div>
          </div>

          {/* Grounded Attribution Footer */}
          <footer className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-[#DCE4D8] pt-6 text-xs text-[#5A6857]">
            <span>
              Aegis Multi-Agent Solana Consensus Engine. Market data, DEX reserves, and 7-day OHLCV powered by{" "}
              <a
                href="https://www.coingecko.com/en/api"
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-[#0D1809] underline"
              >
                CoinGecko API
              </a>
              .
            </span>
            <span className="font-mono">
              /api/agent/orchestrate | /api/mcp | /api/actions/guard/[mint]
            </span>
          </footer>
        </div>
      </section>
    </div>
  );
}
