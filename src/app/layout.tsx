import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Nav } from "@/components/nav";
import { CvProvider } from "@/lib/data/cv-provider";
import { DataProvider } from "@/lib/data/data-provider";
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
  title: "Job Hunt HQ",
  description: "Track applications and referrals, and tailor your CV for software and IT roles.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-zinc-50 text-zinc-900">
        <DataProvider>
          <CvProvider>
            <Nav />
            <main className="mx-auto w-full max-w-7xl flex-1 px-6 py-8 print:p-0">{children}</main>
          </CvProvider>
        </DataProvider>
      </body>
    </html>
  );
}
