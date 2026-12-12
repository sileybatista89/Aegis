# Aegis

**Five-Agent Solana Trade Consensus Engine, Autonomous Portfolio Allocator, Counterfactual Guardrail Lab & Live MCP JSON-RPC 2.0 Server.**

**Live Web App:** https://aegis-solana.netlify.app  
**Demo Video (4K 60fps):** https://youtu.be/pm8X9g1oboQ  
**Live MCP JSON-RPC 2.0 Server:** `https://aegis-solana.netlify.app/api/mcp`  
**Live Solana Action (Blink) Guard:** `https://aegis-solana.netlify.app/api/actions/guard/JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN?tradeUsd=5000`

Built for the **Long Tail Hackathon (AI Agents with CoinGecko Data)**.

---

## Why Aegis?

Autonomous trading agents on Solana fail catastrophically when they execute swaps blindly against thin DEX pools, active mint or freeze keys, or extreme slippage. Aegis replaces single-shot blind execution with a **five-agent consensus desk** and live **Model Context Protocol (MCP)** server that any LLM agent (Claude Desktop, Cursor, LangGraph, OpenAI Agents) or human trader can invoke before moving capital:

1. **Intent Compiler (`POST /api/agent/orchestrate`)**: Parses plain-English trading missions (such as *"Allocate $25,000 safely across JUP, WIF, and BONK under 1% slippage"* or *"Audit $50,000 WIF swap"*) into parallel CoinGecko and Solana RPC tool calls.
2. **Liquidity Depth Agent**: Queries CoinGecko Onchain DEX reserves to model real constant-product slippage and enforce minimum pool liquidity floors.
3. **Volatility & Order-Flow Agent**: Analyzes 42 live 4-hour CoinGecko OHLCV candles (7 days) plus 24-hour buy/sell order flow to detect elevated volatility and dumping pressure.
4. **Solana Authority Agent**: Queries Solana Mainnet RPC (`getParsedAccountInfo` and `getTokenLargestAccounts`) to verify immutable Mint Authority, disabled Freeze Authority, and Top-5 holder concentration.
5. **Consensus Arbiter & Real-Time Counterfactual Lab**: Synthesizes all specialist ballots into an explicit `APPROVE`, `REDUCE_SIZE`, `BLOCK`, or `ALLOCATION READY` verdict with exact safe dollar caps, dry USDC reserve protection, and a deterministic receipt hash. Moving the live counterfactual sliders recalculates every agent ballot and capital cap instantaneously at 60fps.

---

## How CoinGecko API is Used

Aegis grounds every autonomous agent ballot and MCP tool call in live CoinGecko Onchain API endpoints (automatically upgrading to **CoinGecko Analyst / Pro API** when `COINGECKO_PRO_API_KEY` is configured):

- **`/onchain/networks/solana/tokens/{mint}?include=top_pools`**: Pulls live USD price, 24h change, total USD reserve liquidity, 24h volume, and 24h buy/sell transaction counts for slippage modeling and move attribution.
- **`/onchain/networks/solana/pools/{pool}/ohlcv/hour?aggregate=4&limit=42`**: Fetches 42 real 4-hour candles (7 days) to compute realized price swing volatility and render live sparklines.
- **`/onchain/networks/solana/trending_pools?include=base_token`**: Powers the Autonomous Pool Scout that filters trending Solana pools into approved watchlist candidates vs rejected thin/dumping pools.

Visible CoinGecko API attribution is displayed across the app, MCP metadata, and footer.

---

## How Solana is Used

- **Live Solana Mainnet RPC Audits (`@solana/web3.js`)**: Verifies `mintAuthority`, `freezeAuthority`, and Top-5 holder concentration directly against Solana Mainnet SPL mint accounts.
- **Wallet Standard Integration (`@solana/wallet-adapter-react`)**: Connects Phantom, Solflare, or Backpack so users or operators can sign and anchor consensus verdicts on-chain.
- **Live Solana Actions / Blinks (`/api/actions/guard/[mint]` + `/actions.json`)**: Returns live agent verdicts (`GET`) and builds verifiable Solana Memo transactions (`POST`) recording the consensus receipt hash permanently on Solana Mainnet.

---

## Connect Any AI Agent via MCP (`/api/mcp`)

```bash
curl -X POST https://aegis-solana.netlify.app/api/mcp \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'
```

Exposed live JSON-RPC 2.0 MCP tools:
1. `solana_trade_price_guard`
2. `solana_allocate_portfolio`
3. `solana_explain_price_move`
4. `solana_scout_safe_pools`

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

### 1. Natural-Language Multi-Agent Command Hero & Live Telemetry
![Aegis Hero](docs/screenshots/01-aegis-agent-guard-trace.png)

### 2. Counterfactual Stress Lab, Risk-Weighted Allocation & Arbiter Verdict
![Aegis Allocation & Consensus](docs/screenshots/02-aegis-pool-scout.png)

### 3. Live Interactive JSON-RPC 2.0 MCP Server Playground (`/api/mcp`)
![Aegis Live MCP Server](docs/screenshots/03-aegis-live-mcp-server.png)

---

## Attribution

Market prices, DEX liquidity reserves, 7-day 4h OHLCV candles, and trending Solana pools are powered by the [CoinGecko API](https://www.coingecko.com/en/api).
