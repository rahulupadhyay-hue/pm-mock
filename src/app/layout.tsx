import "./globals.css";
import Link from "next/link";
import { Inter } from "next/font/google";

const inter = Inter({ subsets: ["latin"], display: "swap" });

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.className}>
      <body className="min-h-screen bg-gradient-to-b from-indigo-50 via-white to-white text-slate-900 antialiased">
        <header className="sticky top-0 z-10 border-b bg-white/70 backdrop-blur">
          <div className="mx-auto max-w-6xl px-4 py-3 flex items-center justify-between">
            <Link href="/" className="font-semibold tracking-tight text-indigo-700">PM Mock</Link>
            <nav className="text-sm flex items-center gap-4">
              <Link href="/frameworks" className="hover:text-indigo-700">Frameworks</Link>
              <Link href="/practice" className="hover:text-indigo-700">Practice</Link>
              <a href="/start" className="inline-block rounded-md px-3 py-1.5 border border-indigo-200 text-indigo-700 hover:bg-indigo-50">
                Sign in / Start
              </a>
            </nav>
          </div>
        </header>
        {children}
        <footer className="mt-12 border-t bg-white">
          <div className="mx-auto max-w-6xl px-4 py-6 text-xs text-slate-500">
            © {new Date().getFullYear()} PM Mock — Level up your PM interviews.
          </div>
        </footer>
      </body>
    </html>
  );
}
