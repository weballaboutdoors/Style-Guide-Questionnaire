import type { Metadata } from "next";
import { Geist } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Website Brand & Style Discovery Questionnaire",
  description:
    "An executive-level discovery questionnaire that turns leadership input into a website style guide and creative brief.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${geistSans.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-900">
        <header className="border-b border-slate-200 bg-white">
          <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
            <Link href="/" className="font-semibold tracking-tight">
              Brand & Style Discovery
            </Link>
            <nav className="flex gap-4 text-sm text-slate-600">
              <Link href="/questionnaire" className="hover:text-indigo-600">Questionnaire</Link>
              <Link href="/workshop" className="hover:text-indigo-600">Workshop</Link>
              <Link href="/brief" className="hover:text-indigo-600">Brief</Link>
            </nav>
          </div>
        </header>
        <main className="flex-1">{children}</main>
        <footer className="border-t border-slate-200 bg-white py-4 text-center text-xs text-slate-400">
          Discovery questionnaire · responses saved to your shared sheet
        </footer>
      </body>
    </html>
  );
}
