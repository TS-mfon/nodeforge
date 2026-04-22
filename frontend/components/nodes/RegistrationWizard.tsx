"use client";

import { useState } from "react";
import { useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { parseEther } from "viem";
import { REGISTRY_ABI, REGISTRY_ADDRESS } from "@/lib/contracts/NodeForgeRegistry";

interface FormData {
  gpuModel: string;
  vramGB: string;
  ramGB: string;
  storageTB: string;
  pricePerGPUHour: string;
  pricePerCPUHour: string;
  stakeAmount: string;
}

export function RegistrationWizard() {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<FormData>({
    gpuModel: "",
    vramGB: "",
    ramGB: "",
    storageTB: "",
    pricePerGPUHour: "",
    pricePerCPUHour: "",
    stakeAmount: "0.01",
  });

  const { writeContract, data: txHash } = useWriteContract();
  const { isLoading, isSuccess } = useWaitForTransactionReceipt({
    hash: txHash,
  });

  const updateField = (field: keyof FormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = () => {
    writeContract({
      address: REGISTRY_ADDRESS,
      abi: REGISTRY_ABI,
      functionName: "registerNode",
      args: [
        formData.gpuModel,
        BigInt(formData.vramGB || "0"),
        BigInt(formData.ramGB || "0"),
        BigInt(formData.storageTB || "0"),
        parseEther(formData.pricePerGPUHour || "0"),
        parseEther(formData.pricePerCPUHour || "0"),
      ],
      value: parseEther(formData.stakeAmount || "0.01"),
    });
  };

  if (isSuccess) {
    return (
      <div className="card text-center py-12">
        <div className="text-forge-400 text-4xl mb-4">Success</div>
        <h2 className="text-xl font-semibold text-white mb-2">Node Registered!</h2>
        <p className="text-gray-400">
          Your node has been registered on the network.
        </p>
        <a href="/nodes" className="btn-primary inline-block mt-6">
          View My Nodes
        </a>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Step Indicator */}
      <div className="flex items-center space-x-4">
        {[1, 2, 3].map((s) => (
          <div key={s} className="flex items-center">
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${
                s <= step
                  ? "bg-forge-600 text-white"
                  : "bg-gray-800 text-gray-500"
              }`}
            >
              {s}
            </div>
            {s < 3 && (
              <div
                className={`w-16 h-0.5 ${
                  s < step ? "bg-forge-600" : "bg-gray-800"
                }`}
              />
            )}
          </div>
        ))}
      </div>

      {/* Step 1: Hardware Specs */}
      {step === 1 && (
        <div className="card space-y-4">
          <h2 className="text-lg font-semibold">Hardware Specifications</h2>

          <div>
            <label className="block text-sm text-gray-400 mb-1">GPU Model</label>
            <input
              type="text"
              value={formData.gpuModel}
              onChange={(e) => updateField("gpuModel", e.target.value)}
              placeholder="e.g., NVIDIA A100 80GB"
              className="input-field"
            />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">VRAM (GB)</label>
              <input
                type="number"
                value={formData.vramGB}
                onChange={(e) => updateField("vramGB", e.target.value)}
                placeholder="80"
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">RAM (GB)</label>
              <input
                type="number"
                value={formData.ramGB}
                onChange={(e) => updateField("ramGB", e.target.value)}
                placeholder="256"
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Storage (TB)</label>
              <input
                type="number"
                value={formData.storageTB}
                onChange={(e) => updateField("storageTB", e.target.value)}
                placeholder="4"
                className="input-field"
              />
            </div>
          </div>

          <button
            onClick={() => setStep(2)}
            disabled={!formData.gpuModel}
            className="btn-primary w-full"
          >
            Next: Pricing
          </button>
        </div>
      )}

      {/* Step 2: Pricing */}
      {step === 2 && (
        <div className="card space-y-4">
          <h2 className="text-lg font-semibold">Pricing</h2>

          <div>
            <label className="block text-sm text-gray-400 mb-1">
              Price per GPU Hour (ETH)
            </label>
            <input
              type="text"
              value={formData.pricePerGPUHour}
              onChange={(e) => updateField("pricePerGPUHour", e.target.value)}
              placeholder="0.001"
              className="input-field"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">
              Price per CPU Hour (ETH)
            </label>
            <input
              type="text"
              value={formData.pricePerCPUHour}
              onChange={(e) => updateField("pricePerCPUHour", e.target.value)}
              placeholder="0.0001"
              className="input-field"
            />
          </div>

          <div className="flex space-x-3">
            <button onClick={() => setStep(1)} className="btn-secondary flex-1">
              Back
            </button>
            <button
              onClick={() => setStep(3)}
              disabled={!formData.pricePerGPUHour}
              className="btn-primary flex-1"
            >
              Next: Stake
            </button>
          </div>
        </div>
      )}

      {/* Step 3: Staking & Confirm */}
      {step === 3 && (
        <div className="card space-y-4">
          <h2 className="text-lg font-semibold">Stake & Confirm</h2>

          <div>
            <label className="block text-sm text-gray-400 mb-1">
              Stake Amount (ETH) - minimum 0.01 ETH
            </label>
            <input
              type="text"
              value={formData.stakeAmount}
              onChange={(e) => updateField("stakeAmount", e.target.value)}
              placeholder="0.1"
              className="input-field"
            />
          </div>

          <div className="bg-gray-800 rounded-lg p-4 space-y-2 text-sm">
            <h3 className="font-semibold text-white mb-2">Summary</h3>
            <div className="flex justify-between">
              <span className="text-gray-400">GPU</span>
              <span className="text-white">{formData.gpuModel}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">VRAM / RAM / Storage</span>
              <span className="text-white">
                {formData.vramGB}GB / {formData.ramGB}GB / {formData.storageTB}TB
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">GPU Price</span>
              <span className="text-white">{formData.pricePerGPUHour} ETH/hr</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">CPU Price</span>
              <span className="text-white">{formData.pricePerCPUHour} ETH/hr</span>
            </div>
            <div className="flex justify-between border-t border-gray-700 pt-2">
              <span className="text-gray-400 font-semibold">Stake</span>
              <span className="text-forge-400 font-bold">{formData.stakeAmount} ETH</span>
            </div>
          </div>

          <div className="flex space-x-3">
            <button onClick={() => setStep(2)} className="btn-secondary flex-1">
              Back
            </button>
            <button
              onClick={handleSubmit}
              disabled={isLoading}
              className="btn-primary flex-1"
            >
              {isLoading ? "Registering..." : "Register Node"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
