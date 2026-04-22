"use client";

import { useState } from "react";
import { useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { parseEther } from "viem";
import { REGISTRY_ABI, REGISTRY_ADDRESS } from "@/lib/contracts/NodeForgeRegistry";

interface PricingEditorProps {
  nodeId: bigint;
  currentGPUPrice: string;
  currentCPUPrice: string;
}

export function PricingEditor({
  nodeId,
  currentGPUPrice,
  currentCPUPrice,
}: PricingEditorProps) {
  const [gpuPrice, setGpuPrice] = useState(currentGPUPrice);
  const [cpuPrice, setCpuPrice] = useState(currentCPUPrice);

  const { writeContract, data: txHash } = useWriteContract();
  const { isLoading, isSuccess } = useWaitForTransactionReceipt({
    hash: txHash,
  });

  const handleUpdate = () => {
    writeContract({
      address: REGISTRY_ADDRESS,
      abi: REGISTRY_ABI,
      functionName: "updatePricing",
      args: [nodeId, parseEther(gpuPrice || "0"), parseEther(cpuPrice || "0")],
    });
  };

  return (
    <div className="space-y-3">
      <div>
        <label className="block text-sm text-gray-400 mb-1">
          GPU Price (ETH/hr)
        </label>
        <input
          type="text"
          value={gpuPrice}
          onChange={(e) => setGpuPrice(e.target.value)}
          className="input-field"
        />
      </div>
      <div>
        <label className="block text-sm text-gray-400 mb-1">
          CPU Price (ETH/hr)
        </label>
        <input
          type="text"
          value={cpuPrice}
          onChange={(e) => setCpuPrice(e.target.value)}
          className="input-field"
        />
      </div>
      <button
        onClick={handleUpdate}
        disabled={isLoading}
        className="btn-primary w-full"
      >
        {isLoading ? "Updating..." : isSuccess ? "Updated!" : "Update Pricing"}
      </button>
    </div>
  );
}
