import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "NodeForge - 0G Compute Provider Dashboard",
  description: "Register and manage compute nodes on the 0G network",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <Providers>
          <div className="min-h-screen">
            <nav className="border-b border-gray-800 bg-gray-900/80 backdrop-blur-sm">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                  <div className="flex items-center space-x-8">
                    <a href="/" className="text-xl font-bold text-forge-400">
                      NodeForge
                    </a>
                    <div className="hidden md:flex space-x-4">
                      <a href="/dashboard" className="text-gray-300 hover:text-white px-3 py-2 text-sm">
                        Dashboard
                      </a>
                      <a href="/nodes" className="text-gray-300 hover:text-white px-3 py-2 text-sm">
                        Nodes
                      </a>
                      <a href="/jobs" className="text-gray-300 hover:text-white px-3 py-2 text-sm">
                        Jobs
                      </a>
                      <a href="/earnings" className="text-gray-300 hover:text-white px-3 py-2 text-sm">
                        Earnings
                      </a>
                      <a href="/reputation" className="text-gray-300 hover:text-white px-3 py-2 text-sm">
                        Reputation
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </nav>
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
              {children}
            </main>
          </div>
        </Providers>
      </body>
    </html>
  );
}
