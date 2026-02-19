import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Mintlify Gap Analysis',
  description: 'Internal sales tool — documentation feature gap analysis',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#0d1117]">
        <header className="border-b border-[#30363d] bg-[#161b22] px-6 py-3 flex items-center gap-3">
          <svg width="22" height="22" viewBox="0 0 32 32" fill="none">
            <rect width="32" height="32" rx="7" fill="#1a9e5e" />
            <path d="M8 22V10l8 7 8-7v12" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span className="font-semibold text-[#e6edf3] text-sm tracking-tight">Mintlify Gap Analysis</span>
          <span className="ml-1 text-[10px] bg-[#1a9e5e]/20 text-[#1a9e5e] px-2 py-0.5 rounded-full font-medium border border-[#1a9e5e]/30">
            Internal
          </span>
        </header>
        <main className="max-w-[1400px] mx-auto px-4 py-6">{children}</main>
      </body>
    </html>
  );
}
