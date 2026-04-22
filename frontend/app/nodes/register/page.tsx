"use client";

import { ConnectButton } from "@rainbow-me/rainbowkit";
import { useAccount } from "wagmi";
import { RegistrationWizard } from "@/components/nodes/RegistrationWizard";

export default function RegisterNodePage() {
  const { isConnected } = useAccount();

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">Register Node</h1>
          <p className="text-gray-400 mt-1">
            Add a new compute node to the network
          </p>
        </div>
        <ConnectButton />
      </div>

      {isConnected ? (
        <div className="max-w-2xl">
          <RegistrationWizard />
        </div>
      ) : (
        <div className="card text-center py-16">
          <p className="text-gray-400">Connect your wallet to register a node</p>
        </div>
      )}
    </div>
  );
}
