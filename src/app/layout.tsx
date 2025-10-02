import type { Metadata } from "next";
import "./globals.css";
import { Inter } from "next/font/google";
import Link from "next/link";
import { Analytics } from "@vercel/analytics/next";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "Quantium Gas",
  description: "Monitor the web semantically with Websets",
  metadataBase: new URL("https://demo.exa.ai/quantium-gas"),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${inter.variable} antialiased`}
      >
        <div className="min-h-screen flex flex-col relative pb-16">
          <main className="flex-1 w-full">
            {children}
          </main>

          <footer className="fixed bottom-0 left-0 right-0 w-full py-4 bg-secondary-default border-t border-gray-700">
            <div className="max-w-2xl mx-auto px-4">
            </div>
          </footer>

        </div>
        <Analytics />
      </body>
    </html>
  );
}
