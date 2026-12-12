import { NextResponse } from "next/server";
import {
  runAegisTradeGuard,
  runAutonomousPoolScout,
  isValidSolanaAddress,
} from "@/lib/aegisEngine";

export async function POST(req: Request) {
  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  if (body.mode === "scout") {
    const scout = await runAutonomousPoolScout(Number(body.minLiquidityUsd || 100_000));
    return NextResponse.json(scout);
  }

  const mint = String(body.mint || "").trim();
  if (!isValidSolanaAddress(mint)) {
    return NextResponse.json(
      { error: "Please provide a valid Solana SPL token mint address." },
      { status: 400 }
    );
  }

  const evaluation = await runAegisTradeGuard({
    mint,
    tradeUsd: Number(body.tradeUsd || 2500),
    policy: body.policy || {},
  });

  return NextResponse.json(evaluation);
}
