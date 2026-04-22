"use client";

import { useReadContract } from "wagmi";
import { REGISTRY_ABI, REGISTRY_ADDRESS } from "@/lib/contracts/NodeForgeRegistry";

interface NodeStatusGridProps {
  operatorAddress: `0x${string}`;
}

export function NodeStatusGrid({ operatorAddress }: NodeStatusGridProps) {
  const { data: nodeIds } = useReadContract({
    address: REGISTRY_ADDRESS,
    abi: REGISTRY_ABI,
    functionName: "getOperatorNodes",
    args: [operatorAddress],
  });

  if (!nodeIds || (nodeIds as bigint[]).length === 0) {
    return (
      <p className="text-gray-500 text-center py-8">
        No nodes registered yet
      </p>
    );
  }

  return (
    <div className="space-y-3">
      {(nodeIds as bigint[]).map((nodeId) => (
        <NodeStatusRow key={nodeId.toString()} nodeId={nodeId} />
      ))}
    </div>
  );
}

function NodeStatusRow({ nodeId }: { nodeId: bigint }) {
  const { data: nodeInfo } = useReadContract({
    address: REGISTRY_ADDRESS,
    abi: REGISTRY_ABI,
    functionName: "getNode",
    args: [nodeId],
  });

  const node = nodeInfo as {
    gpuModel: string;
    online: boolean;
    jobsCompleted: bigint;
    reputationScore: bigint;
    stakedCollateral: bigint;
  } | undefined;

  if (!node) return null;

  return (
    <div className="flex items-center justify-between p-3 bg-gray-800/50 rounded-lg">
      <div className="flex items-center space-x-3">
        <div className={`w-2.5 h-2.5 rounded-full ${node.online ? "bg-green-500" : "bg-red-500"}`} />
        <div>
          <p className="text-white text-sm font-medium">Node #{nodeId.toString()}</p>
          <p className="text-gray-400 text-xs">{node.gpuModel}</p>
        </div>
      </div>
      <div className="text-right">
        <p className="text-forge-400 text-sm font-semibold">
          {(Number(node.reputationScore) / 100).toFixed(1)}%
        </p>
        <p className="text-gray-500 text-xs">
          {Number(node.jobsCompleted)} jobs
        </p>
      </div>
    </div>
  );
}
