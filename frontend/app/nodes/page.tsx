"use client";

import { ConnectButton } from "@rainbow-me/rainbowkit";
import { useAccount } from "wagmi";
import { NodeCard } from "@/components/nodes/NodeCard";
import { useReadContract } from "wagmi";
import { REGISTRY_ABI, REGISTRY_ADDRESS } from "@/lib/contracts/NodeForgeRegistry";
import Link from "next/link";

export default function NodesPage() {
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
          <h1 className="text-3xl font-bold text-white">My Nodes</h1>
          <p className="text-gray-400 mt-1">
            Manage your registered compute nodes
          </p>
        </div>
        <div className="flex items-center space-x-4">
          <Link href="/nodes/register" className="btn-primary">
            Register Node
          </Link>
          <ConnectButton />
        </div>
      </div>

      {isConnected && address ? (
        <div>
          {nodeIds && (nodeIds as bigint[]).length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {(nodeIds as bigint[]).map((nodeId) => (
                <NodeCard key={nodeId.toString()} nodeId={nodeId} />
              ))}
            </div>
          ) : (
            <div className="card text-center py-16">
              <p className="text-gray-400 mb-4">No nodes registered yet</p>
              <Link href="/nodes/register" className="btn-primary">
                Register Your First Node
              </Link>
            </div>
          )}
        </div>
      ) : (
        <div className="card text-center py-16">
          <p className="text-gray-400">Connect your wallet to view your nodes</p>
        </div>
      )}
    </div>
  );
}
