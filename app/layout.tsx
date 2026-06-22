import type { Metadata } from "next";
import { Geist } from "next/font/google";
import Link from "next/link";
import "./globals.css";
import { HeaderActionsProvider, HeaderActionsSlot } from "@/components/HeaderActions";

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
        <HeaderActionsProvider>
          <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/80 backdrop-blur-md">
            <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4">
              <Link href="/" className="text-lg font-semibold tracking-tight">
                Brand & Style Discovery
              </Link>
              <div className="flex items-center gap-6">
                <nav className="hidden gap-6 text-base text-slate-600 sm:flex">
                  <Link href="/questionnaire" className="hover:text-indigo-600">Questionnaire</Link>
                  <Link href="/brief" className="hover:text-indigo-600">Brief</Link>
                  <Link href="/responses" className="hover:text-indigo-600">Responses</Link>
                </nav>
                <HeaderActionsSlot />
              </div>
            </div>
          </header>
          <main className="flex-1">{children}</main>
          <footer className="border-t border-slate-200 bg-white py-4 text-center text-xs text-slate-400">
            Discovery questionnaire · responses saved to your database
          </footer>
        </HeaderActionsProvider>
      </body>
    </html>
  );
}
