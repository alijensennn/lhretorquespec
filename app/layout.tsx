import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "LHR Torque Spec Database",
  description: "Search and manage LHR torque specifications.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-slate-100 text-slate-950">
        <div className="flex min-h-full flex-col">
          <header className="border-b border-slate-300 bg-white">
            <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
              <Link
                href="/"
                className="flex items-center text-slate-900"
              >
                <Image
                  src="/LHR_Logo.png"
                  alt="LHR logo"
                  width={586}
                  height={121}
                  priority
                  className="h-9 w-auto"
                />
              </Link>

              <nav className="flex flex-wrap gap-2 text-sm font-medium">
                <Link
                  href="/"
                  className="rounded-md border border-slate-300 px-3 py-1.5 text-slate-700 transition hover:bg-slate-100"
                >
                  Database
                </Link>
                <Link
                  href="/import"
                  className="rounded-md border border-slate-300 px-3 py-1.5 text-slate-700 transition hover:bg-slate-100"
                >
                  Import Data
                </Link>
                <Link
                  href="/manage"
                  className="rounded-md border border-slate-300 px-3 py-1.5 text-slate-700 transition hover:bg-slate-100"
                >
                  Manage Data
                </Link>
                <Link
                  href="/advisor"
                  className="rounded-md border border-slate-300 px-3 py-1.5 text-slate-700 transition hover:bg-slate-100"
                >
                  AI Advisor
                </Link>
              </nav>
            </div>
          </header>

          <main className="flex flex-1 flex-col">{children}</main>
        </div>
      </body>
    </html>
  );
}
