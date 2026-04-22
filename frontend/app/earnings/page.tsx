"use client";

import { ConnectButton } from "@rainbow-me/rainbowkit";
import { useAccount } from "wagmi";
import { RevenueChart } from "@/components/earnings/RevenueChart";

export default function EarningsPage() {
  const { isConnected } = useAccount();

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">Earnings</h1>
          <p className="text-gray-400 mt-1">
            Track your compute node revenue
          </p>
        </div>
        <ConnectButton />
      </div>

      {isConnected ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="card">
              <p className="text-gray-400 text-sm">Total Earned</p>
              <p className="text-2xl font-bold text-white mt-1">0.00 ETH</p>
              <p className="text-forge-400 text-sm mt-1">$0.00</p>
            </div>
            <div className="card">
              <p className="text-gray-400 text-sm">This Month</p>
              <p className="text-2xl font-bold text-white mt-1">0.00 ETH</p>
              <p className="text-forge-400 text-sm mt-1">$0.00</p>
            </div>
            <div className="card">
              <p className="text-gray-400 text-sm">Pending Payouts</p>
              <p className="text-2xl font-bold text-white mt-1">0.00 ETH</p>
              <p className="text-forge-400 text-sm mt-1">$0.00</p>
            </div>
          </div>

          <div className="card">
            <h2 className="text-lg font-semibold mb-4">Revenue Over Time</h2>
            <RevenueChart />
          </div>
        </div>
      ) : (
        <div className="card text-center py-16">
          <p className="text-gray-400">Connect your wallet to view earnings</p>
        </div>
      )}
    </div>
  );
}
