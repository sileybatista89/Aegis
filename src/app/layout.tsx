import type { Metadata } from "next";
import "./globals.css";
import { SolanaWalletProvider } from "@/components/SolanaWalletProvider";

export const metadata: Metadata = {
  title: "Aegis | Autonomous Solana Trade Price-Guard Agent & MCP Server",
  description:
    "Traceable autonomous Solana trade guardrails, price-move explainer, pool scout, and live JSON-RPC 2.0 MCP server powered by CoinGecko API.",
  icons: { icon: "/icon.svg" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600;9..40,700&family=IBM+Plex+Mono:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-sans min-h-screen antialiased">
        <SolanaWalletProvider>{children}</SolanaWalletProvider>
      </body>
    </html>
  );
}
