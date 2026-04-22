"use client";

import { useReadContract } from "wagmi";
import { REGISTRY_ABI, REGISTRY_ADDRESS } from "@/lib/contracts/NodeForgeRegistry";

interface StatsCardsProps {
  operatorAddress: `0x${string}`;
}

export function StatsCards({ operatorAddress }: StatsCardsProps) {
  const { data: nodeIds } = useReadContract({
    address: REGISTRY_ADDRESS,
    abi: REGISTRY_ABI,
    functionName: "getOperatorNodes",
    args: [operatorAddress],
  });

  const { data: onlineCount } = useReadContract({
    address: REGISTRY_ADDRESS,
    abi: REGISTRY_ABI,
    functionName: "getOnlineNodeCount",
  });

  const { data: totalNodes } = useReadContract({
    address: REGISTRY_ADDRESS,
    abi: REGISTRY_ABI,
    functionName: "totalNodes",
  });

  const myNodes = nodeIds ? (nodeIds as bigint[]).length : 0;

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
      <div className="card">
        <p className="text-gray-400 text-sm">My Nodes</p>
        <p className="text-3xl font-bold text-white mt-2">{myNodes}</p>
      </div>
      <div className="card">
        <p className="text-gray-400 text-sm">Network Online</p>
        <p className="text-3xl font-bold text-forge-400 mt-2">
          {onlineCount !== undefined ? Number(onlineCount).toString() : "0"}
        </p>
      </div>
      <div className="card">
        <p className="text-gray-400 text-sm">Total Network Nodes</p>
        <p className="text-3xl font-bold text-white mt-2">
          {totalNodes !== undefined ? Number(totalNodes).toString() : "0"}
        </p>
      </div>
      <div className="card">
        <p className="text-gray-400 text-sm">Total Earned</p>
        <p className="text-3xl font-bold text-white mt-2">0.00 ETH</p>
      </div>
    </div>
  );
}
