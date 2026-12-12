import { NextResponse } from "next/server";
import { PublicKey, Transaction, TransactionInstruction } from "@solana/web3.js";
import { runAegisTradeGuard, getSolanaConnection, isValidSolanaAddress } from "@/lib/aegisEngine";

const MEMO_PROGRAM_ID = new PublicKey("MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr");

const HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET,POST,PUT,OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, Content-Encoding, Accept-Encoding",
  "X-Action-Version": "2.1.3",
  "X-Blockchain-Ids": "solana:5eykt4UsFv8P8NJdTREpY1vzqKqZKvdp",
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: HEADERS });
}

export async function GET(
  req: Request,
  context: { params: Promise<{ mint: string }> }
) {
  const { mint } = await context.params;
  const clean = decodeURIComponent(mint).trim();
  const url = new URL(req.url);
  const tradeUsd = Math.max(10, Number(url.searchParams.get("tradeUsd") || 2500));

  if (!isValidSolanaAddress(clean)) {
    return NextResponse.json({ message: "Invalid Solana token mint." }, { status: 400, headers: HEADERS });
  }

  const ev = await runAegisTradeGuard({ mint: clean, tradeUsd });
  const origin = url.origin;

  return NextResponse.json(
    {
      type: "action",
      icon: `${origin}/icon.svg`,
      title: `Aegis Guard: ${ev.verdict} ${ev.symbol} ($${tradeUsd.toLocaleString("en-US")})`,
      description: `${ev.summary} ${ev.whyItMoved}`,
      label: "Attest Agent Verdict On-Chain",
      links: {
        actions: [
          {
            label: `Attest ${ev.verdict} for ${ev.symbol} On-Chain`,
            href: `${origin}/api/actions/guard/${clean}?tradeUsd=${tradeUsd}`,
          },
        ],
      },
    },
    { headers: HEADERS }
  );
}

export async function POST(
  req: Request,
  context: { params: Promise<{ mint: string }> }
) {
  const { mint } = await context.params;
  const clean = decodeURIComponent(mint).trim();
  const url = new URL(req.url);
  const tradeUsd = Math.max(10, Number(url.searchParams.get("tradeUsd") || 2500));

  if (!isValidSolanaAddress(clean)) {
    return NextResponse.json({ message: "Invalid Solana token mint." }, { status: 400, headers: HEADERS });
  }

  let body: { account?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ message: "Missing JSON body." }, { status: 400, headers: HEADERS });
  }

  if (!body.account || !isValidSolanaAddress(body.account)) {
    return NextResponse.json({ message: "Invalid Solana wallet address." }, { status: 400, headers: HEADERS });
  }

  const ev = await runAegisTradeGuard({ mint: clean, tradeUsd });
  const payer = new PublicKey(body.account);
  const conn = getSolanaConnection();
  const { blockhash } = await conn.getLatestBlockhash("confirmed");

  const memo = `Aegis AI Guard | ${ev.verdict} | ${ev.symbol} | Size: $${tradeUsd} | Slip: ${ev.estSlippagePct.toFixed(2)}% | Score: ${ev.confidenceScore}/100 | CoinGecko API`;

  const tx = new Transaction({ feePayer: payer, recentBlockhash: blockhash });
  tx.add(
    new TransactionInstruction({
      keys: [{ pubkey: payer, isSigner: true, isWritable: false }],
      programId: MEMO_PROGRAM_ID,
      data: Buffer.from(memo, "utf-8"),
    })
  );

  const serialized = tx.serialize({ requireAllSignatures: false, verifySignatures: false });
  return NextResponse.json(
    {
      type: "transaction",
      transaction: serialized.toString("base64"),
      message: `Sign to attest Aegis AI Guard decision (${ev.verdict} on ${ev.symbol}) on Solana mainnet.`,
    },
    { headers: HEADERS }
  );
}
