"use client";

import { ConnectButton } from "@rainbow-me/rainbowkit";
import { useAccount } from "wagmi";
import Link from "next/link";

export default function HomePage() {
  const { isConnected } = useAccount();

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold text-white">NodeForge</h1>
          <p className="text-gray-400 mt-2 text-lg">
            0G Compute Provider Dashboard
          </p>
        </div>
        <ConnectButton />
      </div>

      {isConnected ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Link href="/dashboard" className="card hover:border-forge-500 transition-colors group">
            <h3 className="text-lg font-semibold text-white group-hover:text-forge-400">
              Dashboard
            </h3>
            <p className="text-gray-400 mt-2 text-sm">
              Overview of your nodes, earnings, and performance
            </p>
          </Link>

          <Link href="/nodes" className="card hover:border-forge-500 transition-colors group">
            <h3 className="text-lg font-semibold text-white group-hover:text-forge-400">
              My Nodes
            </h3>
            <p className="text-gray-400 mt-2 text-sm">
              View and manage your registered compute nodes
            </p>
          </Link>

          <Link href="/nodes/register" className="card hover:border-forge-500 transition-colors group">
            <h3 className="text-lg font-semibold text-white group-hover:text-forge-400">
              Register Node
            </h3>
            <p className="text-gray-400 mt-2 text-sm">
              Register a new compute node on the network
            </p>
          </Link>

          <Link href="/jobs" className="card hover:border-forge-500 transition-colors group">
            <h3 className="text-lg font-semibold text-white group-hover:text-forge-400">
              Job Queue
            </h3>
            <p className="text-gray-400 mt-2 text-sm">
              View pending and completed compute jobs
            </p>
          </Link>

          <Link href="/earnings" className="card hover:border-forge-500 transition-colors group">
            <h3 className="text-lg font-semibold text-white group-hover:text-forge-400">
              Earnings
            </h3>
            <p className="text-gray-400 mt-2 text-sm">
              Track revenue and earnings history
            </p>
          </Link>

          <Link href="/reputation" className="card hover:border-forge-500 transition-colors group">
            <h3 className="text-lg font-semibold text-white group-hover:text-forge-400">
              Reputation
            </h3>
            <p className="text-gray-400 mt-2 text-sm">
              SLA metrics and reputation scoring
            </p>
          </Link>
        </div>
      ) : (
        <div className="card text-center py-16">
          <h2 className="text-xl font-semibold mb-4">
            Connect your wallet to get started
          </h2>
          <p className="text-gray-400 mb-6">
            Register compute nodes and start earning on the 0G network
          </p>
          <ConnectButton />
        </div>
      )}
    </div>
  );
}
