import { NextResponse } from "next/server";
import {
  parseNaturalIntent,
  runAegisTradeGuard,
  runPortfolioAllocation,
  runAutonomousPoolScout,
  DEFAULT_POLICY,
  type GuardPolicy,
} from "@/lib/aegisEngine";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const prompt = String(body?.prompt || "").trim();
    const parsed = parseNaturalIntent(prompt || "Allocate $25,000 safely across JUP, WIF, and BONK");

    const policyOverrides: Partial<GuardPolicy> = body?.policy || {};
    const effectivePolicy: GuardPolicy = {
      ...DEFAULT_POLICY,
      maxSlippagePct:
        typeof policyOverrides.maxSlippagePct === "number"
          ? policyOverrides.maxSlippagePct
          : parsed.maxSlippagePct,
      minLiquidityUsd:
        typeof policyOverrides.minLiquidityUsd === "number"
          ? policyOverrides.minLiquidityUsd
          : parsed.minLiquidityUsd,
      maxTop5HolderPct:
        typeof policyOverrides.maxTop5HolderPct === "number"
          ? policyOverrides.maxTop5HolderPct
          : DEFAULT_POLICY.maxTop5HolderPct,
      requireMintRevoked:
        typeof policyOverrides.requireMintRevoked === "boolean"
          ? policyOverrides.requireMintRevoked
          : DEFAULT_POLICY.requireMintRevoked,
      requireFreezeDisabled:
        typeof policyOverrides.requireFreezeDisabled === "boolean"
          ? policyOverrides.requireFreezeDisabled
          : DEFAULT_POLICY.requireFreezeDisabled,
    };

    const effectiveTradeUsd =
      typeof body?.tradeUsd === "number" && body.tradeUsd >= 50 ? body.tradeUsd : parsed.tradeUsd;

    const mode = body?.forceMode || parsed.mode;

    if (mode === "SCOUT") {
      const scout = await runAutonomousPoolScout(effectivePolicy.minLiquidityUsd);
      return NextResponse.json({
        mode: "SCOUT",
        parsed: { ...parsed, tradeUsd: effectiveTradeUsd, maxSlippagePct: effectivePolicy.maxSlippagePct },
        policy: effectivePolicy,
        scout,
      });
    }

    if (mode === "ALLOCATE") {
      const allocation = await runPortfolioAllocation({
        mints: body?.mints?.length ? body.mints : parsed.mints,
        totalBudgetUsd: effectiveTradeUsd,
        policy: effectivePolicy,
      });
      return NextResponse.json({
        mode: "ALLOCATE",
        parsed: { ...parsed, tradeUsd: effectiveTradeUsd, maxSlippagePct: effectivePolicy.maxSlippagePct },
        policy: effectivePolicy,
        allocation,
        primaryEvaluation: allocation.allocations[0]?.evaluation || null,
      });
    }

    const targetMint = body?.mint || parsed.mints[0];
    const evaluation = await runAegisTradeGuard({
      mint: targetMint,
      tradeUsd: effectiveTradeUsd,
      policy: effectivePolicy,
    });

    return NextResponse.json({
      mode: "GUARD",
      parsed: { ...parsed, tradeUsd: effectiveTradeUsd, maxSlippagePct: effectivePolicy.maxSlippagePct },
      policy: effectivePolicy,
      evaluation,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Agent orchestration failed." },
      { status: 500 }
    );
  }
}
