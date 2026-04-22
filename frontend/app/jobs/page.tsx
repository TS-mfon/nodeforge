"use client";

import { ConnectButton } from "@rainbow-me/rainbowkit";
import { useAccount } from "wagmi";
import { JobQueue } from "@/components/jobs/JobQueue";

export default function JobsPage() {
  const { address, isConnected } = useAccount();

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">Job Queue</h1>
          <p className="text-gray-400 mt-1">
            View pending and completed compute jobs
          </p>
        </div>
        <ConnectButton />
      </div>

      {isConnected && address ? (
        <div className="card">
          <JobQueue operatorAddress={address} />
        </div>
      ) : (
        <div className="card text-center py-16">
          <p className="text-gray-400">Connect your wallet to view jobs</p>
        </div>
      )}
    </div>
  );
}
