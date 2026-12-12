import { NextResponse } from "next/server";
import {
  runAegisTradeGuard,
  runPortfolioAllocation,
  runAutonomousPoolScout,
  isValidSolanaAddress,
  KNOWN_SOLANA_TOKENS,
} from "@/lib/aegisEngine";

const MCP_TOOLS = [
  {
    name: "solana_trade_price_guard",
    description:
      "Run 3 specialist agents (CoinGecko Liquidity, 7-day OHLCV Volatility, Solana Mainnet RPC Authority) and a Consensus Arbiter on a proposed Solana swap. Returns APPROVE, REDUCE_SIZE, or BLOCK with signed agent ballots and a verifiable receipt hash.",
    inputSchema: {
      type: "object",
      properties: {
        mint: { type: "string", description: "Solana SPL token mint address" },
        tradeUsd: { type: "number", description: "Proposed swap size in USD" },
        minLiquidityUsd: { type: "number", description: "Minimum pool liquidity floor in USD (default 250000)" },
        maxSlippagePct: { type: "number", description: "Maximum allowed slippage percentage (default 1.0)" },
      },
      required: ["mint", "tradeUsd"],
    },
  },
  {
    name: "solana_allocate_portfolio",
    description:
      "Autonomously allocate a USD budget across multiple Solana SPL tokens inversely weighted by CoinGecko 7-day volatility and DEX depth, automatically vetoing unsafe tokens and enforcing slippage ceilings.",
    inputSchema: {
      type: "object",
      properties: {
        mints: {
          type: "array",
          items: { type: "string" },
          description: "Array of 2 to 4 Solana SPL token mint addresses",
        },
        totalBudgetUsd: { type: "number", description: "Total USD capital budget to allocate" },
        maxSlippagePct: { type: "number", description: "Per-leg maximum slippage cap (default 1.0)" },
      },
      required: ["mints", "totalBudgetUsd"],
    },
  },
  {
    name: "solana_explain_price_move",
    description:
      "Explain why a Solana token moved over the past 24 hours using traceable CoinGecko DEX volume, buy/sell imbalance, liquidity turnover, and 7-day 4h OHLCV range.",
    inputSchema: {
      type: "object",
      properties: {
        mint: { type: "string", description: "Solana SPL token mint address" },
      },
      required: ["mint"],
    },
  },
  {
    name: "solana_scout_safe_pools",
    description:
      "Autonomously scan live trending Solana pools from CoinGecko and filter candidates against minimum liquidity and order-flow guardrails.",
    inputSchema: {
      type: "object",
      properties: {
        minLiquidityUsd: { type: "number", description: "Minimum pool liquidity floor in USD (default 250000)" },
      },
    },
  },
];

export async function GET() {
  return NextResponse.json({
    name: "aegis-solana-mcp",
    version: "2.0.0",
    protocol: "MCP JSON-RPC 2.0 over HTTP",
    endpoint: "/api/mcp",
    tools: MCP_TOOLS,
    attribution: "Powered by CoinGecko API and Solana Mainnet RPC",
  });
}

export async function POST(req: Request) {
  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } },
      { status: 400 }
    );
  }

  const id = body?.id ?? 1;
  const method = body?.method;

  if (method === "initialize") {
    return NextResponse.json({
      jsonrpc: "2.0",
      id,
      result: {
        protocolVersion: "2024-11-05",
        serverInfo: { name: "aegis-solana-mcp", version: "2.0.0" },
        capabilities: { tools: {} },
      },
    });
  }

  if (method === "tools/list") {
    return NextResponse.json({
      jsonrpc: "2.0",
      id,
      result: { tools: MCP_TOOLS },
    });
  }

  if (method === "tools/call") {
    const toolName = body?.params?.name;
    const args = body?.params?.arguments || {};

    if (toolName === "solana_trade_price_guard" || toolName === "solana_explain_price_move") {
      const rawMint = String(args.mint || KNOWN_SOLANA_TOKENS.JUP.mint);
      if (!isValidSolanaAddress(rawMint)) {
        return NextResponse.json({
          jsonrpc: "2.0",
          id,
          error: { code: -32602, message: "Valid Solana token mint address is required." },
        });
      }
      const evaluation = await runAegisTradeGuard({
        mint: rawMint,
        tradeUsd: Number(args.tradeUsd || 15000),
        policy: {
          ...(args.minLiquidityUsd ? { minLiquidityUsd: Number(args.minLiquidityUsd) } : {}),
          ...(args.maxSlippagePct ? { maxSlippagePct: Number(args.maxSlippagePct) } : {}),
        },
      });
      return NextResponse.json({
        jsonrpc: "2.0",
        id,
        result: {
          content: [{ type: "text", text: JSON.stringify(evaluation, null, 2) }],
          structuredContent: evaluation,
        },
      });
    }

    if (toolName === "solana_allocate_portfolio") {
      const mints: string[] =
        Array.isArray(args.mints) && args.mints.length >= 2
          ? args.mints.map(String)
          : [
              KNOWN_SOLANA_TOKENS.JUP.mint,
              KNOWN_SOLANA_TOKENS.WIF.mint,
              KNOWN_SOLANA_TOKENS.BONK.mint,
            ];
      const allocation = await runPortfolioAllocation({
        mints,
        totalBudgetUsd: Number(args.totalBudgetUsd || 25000),
        policy: {
          ...(args.maxSlippagePct ? { maxSlippagePct: Number(args.maxSlippagePct) } : {}),
        },
      });
      return NextResponse.json({
        jsonrpc: "2.0",
        id,
        result: {
          content: [{ type: "text", text: JSON.stringify(allocation, null, 2) }],
          structuredContent: allocation,
        },
      });
    }

    if (toolName === "solana_scout_safe_pools") {
      const scout = await runAutonomousPoolScout(Number(args.minLiquidityUsd || 250_000));
      return NextResponse.json({
        jsonrpc: "2.0",
        id,
        result: {
          content: [{ type: "text", text: JSON.stringify(scout, null, 2) }],
          structuredContent: scout,
        },
      });
    }

    return NextResponse.json({
      jsonrpc: "2.0",
      id,
      error: { code: -32601, message: `Unknown tool: ${toolName}` },
    });
  }

  return NextResponse.json({
    jsonrpc: "2.0",
    id,
    error: { code: -32601, message: `Method not found: ${method}` },
  });
}
