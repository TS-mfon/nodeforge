"use client";

import { useReadContract } from "wagmi";
import { formatEther } from "viem";
import { REGISTRY_ABI, REGISTRY_ADDRESS } from "@/lib/contracts/NodeForgeRegistry";

interface NodeCardProps {
  nodeId: bigint;
}

export function NodeCard({ nodeId }: NodeCardProps) {
  const { data: nodeInfo } = useReadContract({
    address: REGISTRY_ADDRESS,
    abi: REGISTRY_ABI,
    functionName: "getNode",
    args: [nodeId],
  });

  const node = nodeInfo as {
    operator: string;
    gpuModel: string;
    vramGB: bigint;
    ramGB: bigint;
    storageTB: bigint;
    pricePerGPUHour: bigint;
    pricePerCPUHour: bigint;
    stakedCollateral: bigint;
    online: boolean;
    registeredAt: bigint;
    jobsCompleted: bigint;
    jobsFailed: bigint;
    reputationScore: bigint;
  } | undefined;

  if (!node) {
    return (
      <div className="card animate-pulse">
        <div className="h-4 bg-gray-700 rounded w-1/2 mb-4" />
        <div className="h-3 bg-gray-700 rounded w-3/4 mb-2" />
        <div className="h-3 bg-gray-700 rounded w-2/3" />
      </div>
    );
  }

  const reputation = Number(node.reputationScore) / 100;
  const totalJobs = Number(node.jobsCompleted) + Number(node.jobsFailed);

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-white">
          Node #{nodeId.toString()}
        </h3>
        <div className={`flex items-center space-x-1.5 px-2 py-1 rounded-full text-xs font-semibold ${
          node.online
            ? "bg-green-900/50 text-green-400"
            : "bg-red-900/50 text-red-400"
        }`}>
          <div className={`w-2 h-2 rounded-full ${node.online ? "bg-green-500" : "bg-red-500"}`} />
          <span>{node.online ? "Online" : "Offline"}</span>
        </div>
      </div>

      <div className="space-y-3 text-sm">
        <div className="flex justify-between">
          <span className="text-gray-400">GPU</span>
          <span className="text-white">{node.gpuModel}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-400">VRAM</span>
          <span className="text-white">{Number(node.vramGB)} GB</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-400">RAM</span>
          <span className="text-white">{Number(node.ramGB)} GB</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-400">Storage</span>
          <span className="text-white">{Number(node.storageTB)} TB</span>
        </div>

        <div className="border-t border-gray-800 pt-3">
          <div className="flex justify-between">
            <span className="text-gray-400">GPU/hr</span>
            <span className="text-white">{formatEther(node.pricePerGPUHour)} ETH</span>
          </div>
          <div className="flex justify-between mt-1">
            <span className="text-gray-400">CPU/hr</span>
            <span className="text-white">{formatEther(node.pricePerCPUHour)} ETH</span>
          </div>
        </div>

        <div className="border-t border-gray-800 pt-3">
          <div className="flex justify-between">
            <span className="text-gray-400">Staked</span>
            <span className="text-white">{formatEther(node.stakedCollateral)} ETH</span>
          </div>
          <div className="flex justify-between mt-1">
            <span className="text-gray-400">Reputation</span>
            <span className="text-forge-400 font-semibold">{reputation.toFixed(2)}%</span>
          </div>
          <div className="flex justify-between mt-1">
            <span className="text-gray-400">Jobs</span>
            <span className="text-white">{totalJobs} ({Number(node.jobsCompleted)} ok / {Number(node.jobsFailed)} fail)</span>
          </div>
        </div>
      </div>
    </div>
  );
}
