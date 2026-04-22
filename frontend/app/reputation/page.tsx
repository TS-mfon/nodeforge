"use client";

import { ConnectButton } from "@rainbow-me/rainbowkit";
import { useAccount, useReadContract } from "wagmi";
import { REGISTRY_ABI, REGISTRY_ADDRESS } from "@/lib/contracts/NodeForgeRegistry";

export default function ReputationPage() {
  const { address, isConnected } = useAccount();

  const { data: nodeIds } = useReadContract({
    address: REGISTRY_ADDRESS,
    abi: REGISTRY_ABI,
    functionName: "getOperatorNodes",
    args: address ? [address] : undefined,
  });

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">Reputation</h1>
          <p className="text-gray-400 mt-1">SLA metrics and reputation scoring</p>
        </div>
        <ConnectButton />
      </div>

      {isConnected && address ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="card text-center">
              <p className="text-gray-400 text-sm">Total Nodes</p>
              <p className="text-3xl font-bold text-white mt-2">
                {nodeIds ? (nodeIds as bigint[]).length : 0}
              </p>
            </div>
            <div className="card text-center">
              <p className="text-gray-400 text-sm">Avg Reputation</p>
              <p className="text-3xl font-bold text-forge-400 mt-2">--</p>
            </div>
            <div className="card text-center">
              <p className="text-gray-400 text-sm">Jobs Completed</p>
              <p className="text-3xl font-bold text-white mt-2">0</p>
            </div>
            <div className="card text-center">
              <p className="text-gray-400 text-sm">Success Rate</p>
              <p className="text-3xl font-bold text-white mt-2">--%</p>
            </div>
          </div>

          <div className="card">
            <h2 className="text-lg font-semibold mb-4">Reputation Breakdown</h2>
            <div className="space-y-4">
              {nodeIds && (nodeIds as bigint[]).length > 0 ? (
                (nodeIds as bigint[]).map((nodeId) => (
                  <ReputationRow key={nodeId.toString()} nodeId={nodeId} />
                ))
              ) : (
                <p className="text-gray-500 text-center py-8">
                  No nodes registered. Register a node to start building reputation.
                </p>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="card text-center py-16">
          <p className="text-gray-400">Connect your wallet to view reputation</p>
        </div>
      )}
    </div>
  );
}

function ReputationRow({ nodeId }: { nodeId: bigint }) {
  const { data: nodeInfo } = useReadContract({
    address: REGISTRY_ADDRESS,
    abi: REGISTRY_ABI,
    functionName: "getNode",
    args: [nodeId],
  });

  const node = nodeInfo as {
    gpuModel: string;
    reputationScore: bigint;
    jobsCompleted: bigint;
    jobsFailed: bigint;
    online: boolean;
  } | undefined;

  if (!node) return null;

  const reputation = Number(node.reputationScore) / 100;
  const total = Number(node.jobsCompleted) + Number(node.jobsFailed);
  const successRate = total > 0 ? (Number(node.jobsCompleted) / total) * 100 : 0;

  return (
    <div className="flex items-center justify-between p-4 bg-gray-800/50 rounded-lg">
      <div className="flex items-center space-x-4">
        <div className={`w-3 h-3 rounded-full ${node.online ? "bg-green-500" : "bg-red-500"}`} />
        <div>
          <p className="text-white font-medium">Node #{nodeId.toString()}</p>
          <p className="text-gray-400 text-sm">{node.gpuModel}</p>
        </div>
      </div>
      <div className="flex items-center space-x-6 text-sm">
        <div className="text-right">
          <p className="text-gray-400">Reputation</p>
          <p className="text-forge-400 font-semibold">{reputation.toFixed(2)}%</p>
        </div>
        <div className="text-right">
          <p className="text-gray-400">Jobs</p>
          <p className="text-white">{total}</p>
        </div>
        <div className="text-right">
          <p className="text-gray-400">Success</p>
          <p className="text-white">{successRate.toFixed(1)}%</p>
        </div>
      </div>
    </div>
  );
}
