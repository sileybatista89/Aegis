# Aegis

**Autonomous Solana Trade Price-Guard Agent, Market Move Explainer & Live MCP Server.**

**Live Agent Console:** https://aegis-solana.netlify.app  
**Live MCP JSON-RPC 2.0 Server:** `https://aegis-solana.netlify.app/api/mcp`  
**Live Solana Action (Blink) Guard:** `https://aegis-solana.netlify.app/api/actions/guard/JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN?tradeUsd=5000`

Built for the **Long Tail Hackathon (AI Agents with CoinGecko Data)**.

---

## Why Aegis?

Autonomous trading agents on Solana fail catastrophically when they execute swaps blindly against thin DEX pools, active freeze authorities, or extreme slippage. Aegis acts as a traceable pre-execution guardrail layer and live **Model Context Protocol (MCP)** server that any LLM agent (Claude, Cursor, LangGraph, OpenAI Agents) or human trader can invoke before signing a swap:

- Evaluates every proposed trade against **5 programmable guardrails** (`minLiquidityUsd`, `maxSlippagePct`, `requireMintRevoked`, `requireFreezeDisabled`, `maxTop5HolderPct`).
- Outputs an explicit **`APPROVE`**, **`REDUCE_SIZE`** (with exact computed max safe USD cap), or **`BLOCK`** verdict accompanied by a **step-by-step tool trace** with millisecond latencies.
- Synthesizes a traceable **"Why Did It Move?"** brief grounded in real CoinGecko volume turnover, buy/sell ratio, and 7-day OHLCV swing.
- Runs an **Autonomous Pool Scout** that filters live trending Solana pools against liquidity and sell-pressure thresholds.

---

## How CoinGecko API is Used

Aegis grounds every agent tool call in traceable CoinGecko Onchain API endpoints (automatically upgrading to **CoinGecko Analyst / Pro API** when `COINGECKO_PRO_API_KEY` is configured):

- **`coingecko_onchain_token_pools` (`/onchain/networks/solana/tokens/{mint}?include=top_pools`)**: Pulls live price, 24h change, total USD reserve liquidity, 24h volume, and 24h buys/sells for slippage modeling and move attribution.
- **`coingecko_pool_ohlcv_anomaly` (`/onchain/networks/solana/pools/{pool}/ohlcv/hour?aggregate=4&limit=42`)**: Analyzes 42 real 4-hour candles (7 days) to measure price swing volatility.
- **`solana_scout_safe_pools` (`/onchain/networks/solana/trending_pools?include=base_token`)**: Scans live trending Solana pools and autonomously flags approved watchlist candidates vs rejected thin/dumping pools.

Visible CoinGecko API attribution is displayed across the agent console, MCP metadata, and on-chain Memo attestations.

---

## How Solana is Used

- **Live Solana Mainnet RPC Audits (`@solana/web3.js`)**: Runs `getParsedAccountInfo` and `getTokenLargestAccounts` to verify `mintAuthority`, `freezeAuthority`, and Top-5 holder concentration on Solana mainnet.
- **Wallet Standard Integration (`@solana/wallet-adapter-react`)**: Connects Phantom, Solflare, or Backpack so users or agents can sign and attest verdicts on-chain.
- **Live Solana Actions / Blinks (`/api/actions/guard/[mint]` + `/actions.json`)**: Returns the agent's live guard decision (`GET`) and builds a verifiable Solana Memo transaction (`POST`) recording the approved/blocked verdict and slippage audit permanently on Solana mainnet.

---

## Connect Any AI Agent via MCP (`/api/mcp`)

```bash
curl -X POST https://aegis-solana.netlify.app/api/mcp \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'
```

Exposed MCP tools:
1. `solana_trade_price_guard`
2. `solana_explain_price_move`
3. `solana_scout_safe_pools`

---

## Local Setup

```bash
npm install --legacy-peer-deps
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Screenshots

### 1. Autonomous Trade Price-Guard Verdict, Grounded Move Synthesis & Tool Trace
![Aegis Trade Price-Guard Trace](docs/screenshots/01-aegis-agent-guard-trace.png)

### 2. Autonomous Solana Pool Scout (CoinGecko Trending Filter)
![Aegis Pool Scout](docs/screenshots/02-aegis-pool-scout.png)

### 3. Live JSON-RPC 2.0 MCP Server (`/api/mcp`) Inspector
![Aegis Live MCP Server](docs/screenshots/03-aegis-live-mcp-server.png)

---

## Attribution

Market prices, DEX liquidity reserves, 7-day OHLCV candles, and trending Solana pools are powered by the [CoinGecko API](https://www.coingecko.com/en/api).
