# NodeForge - 0G Compute Provider Dashboard

Register and manage compute nodes on the 0G network. Track jobs, earnings, and reputation.

## Architecture

- **Smart Contract (NodeForgeRegistry)**: Node registration, pricing, SLA tracking, reputation scoring
- **Frontend dApp**: Next.js dashboard for managing nodes, monitoring jobs, and viewing earnings

## Quick Start

### Contracts
```bash
cd contracts
forge install
forge build
forge test
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

## Features
- Node registration with GPU/CPU specs and pricing
- Staking collateral management
- Job completion tracking with reputation system
- Earnings visualization
- SLA metrics dashboard
