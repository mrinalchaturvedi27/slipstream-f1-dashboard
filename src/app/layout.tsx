import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Orbitron } from "next/font/google";
import "./globals.css";
import { Sidebar } from "@/components/layout/sidebar";
import { TopBar } from "@/components/layout/topbar";
import { Ticker } from "@/components/layout/ticker";

const sans = Inter({ variable: "--font-sans", subsets: ["latin"], display: "swap" });
const mono = JetBrains_Mono({ variable: "--font-mono", subsets: ["latin"], display: "swap" });
const display = Orbitron({ variable: "--font-display", subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  title: "SLIPSTREAM — F1 Command Center",
  description: "A live, comprehensive Formula 1 dashboard. Standings, schedule, historicals, news.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${sans.variable} ${mono.variable} ${display.variable}`}>
      <body className="min-h-screen antialiased">
        <div className="flex min-h-screen">
          <Sidebar />
          <div className="flex flex-1 flex-col min-w-0">
            <TopBar />
            <Ticker />
            <main className="flex-1 min-w-0">{children}</main>
            <footer className="border-t border-[var(--border)] px-6 py-4 text-xs text-[var(--muted)] flex justify-between flex-wrap gap-2">
              <span>SLIPSTREAM · F1 Command Center</span>
              <span>Data: Jolpica (Ergast) · OpenF1 · Autosport RSS</span>
            </footer>
          </div>
        </div>
      </body>
    </html>
  );
}
