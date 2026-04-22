"use client";

import { ConnectButton } from "@rainbow-me/rainbowkit";
import { useAccount } from "wagmi";
import { StatsCards } from "@/components/dashboard/StatsCards";
import { NodeStatusGrid } from "@/components/dashboard/NodeStatusGrid";
import { EarningsChart } from "@/components/dashboard/EarningsChart";

export default function DashboardPage() {
  const { address, isConnected } = useAccount();

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">Dashboard</h1>
          <p className="text-gray-400 mt-1">
            Overview of your compute nodes and performance
          </p>
        </div>
        <ConnectButton />
      </div>

      {isConnected && address ? (
        <div className="space-y-6">
          <StatsCards operatorAddress={address} />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="card">
              <h2 className="text-lg font-semibold mb-4">Node Status</h2>
              <NodeStatusGrid operatorAddress={address} />
            </div>
            <div className="card">
              <h2 className="text-lg font-semibold mb-4">Earnings Overview</h2>
              <EarningsChart />
            </div>
          </div>
        </div>
      ) : (
        <div className="card text-center py-16">
          <p className="text-gray-400">Connect your wallet to view dashboard</p>
        </div>
      )}
    </div>
  );
}
