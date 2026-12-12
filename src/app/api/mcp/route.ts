import { NextResponse } from "next/server";
import {
  runAegisTradeGuard,
  runAutonomousPoolScout,
  isValidSolanaAddress,
} from "@/lib/aegisEngine";

const MCP_TOOLS = [
  {
    name: "solana_trade_price_guard",
    description:
      "Evaluate a proposed Solana token swap against live CoinGecko DEX liquidity, 7-day OHLCV volatility, and Solana Mainnet RPC mint/freeze/holder checks. Returns APPROVE, REDUCE_SIZE, or BLOCK with a traceable rule log.",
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
    name: "solana_explain_price_move",
    description:
      "Explain why a Solana token moved over the past 24 hours using traceable CoinGecko DEX volume, buy/sell imbalance, liquidity turnover, and 7-day OHLCV range.",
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
        minLiquidityUsd: { type: "number", description: "Minimum pool liquidity floor in USD (default 100000)" },
      },
    },
  },
];

export async function GET() {
  return NextResponse.json({
    name: "aegis-solana-mcp",
    version: "1.0.0",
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
        serverInfo: { name: "aegis-solana-mcp", version: "1.0.0" },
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
      if (!args.mint || !isValidSolanaAddress(String(args.mint))) {
        return NextResponse.json({
          jsonrpc: "2.0",
          id,
          error: { code: -32602, message: "Valid Solana token mint address is required." },
        });
      }
      const evaluation = await runAegisTradeGuard({
        mint: String(args.mint),
        tradeUsd: Number(args.tradeUsd || 2500),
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

    if (toolName === "solana_scout_safe_pools") {
      const scout = await runAutonomousPoolScout(Number(args.minLiquidityUsd || 100_000));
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
