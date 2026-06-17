# Avalanche Fuji Testnet Smart Contract Deployment Guide

This guide describes how to deploy the **ERC-8004 Agent Identity Registry** and **x402 Payment Escrow Manager** contracts on the Avalanche Fuji Testnet.

---

## 🚀 Network Configuration

To deploy on Fuji, add the network to your Web3 wallet (e.g., MetaMask) or config files (Hardhat/Foundry):

* **Network Name**: Avalanche Fuji Testnet
* **New RPC URL**: `https://api.avax-test.network/ext/bc/C/rpc`
* **Chain ID**: `43113`
* **Currency Symbol**: `AVAX`
* **Block Explorer URL**: [Fuji Snowtrace](https://testnet.snowtrace.io/)

---

## 🚰 Getting Testnet AVAX Faucet

Before deploying, make sure your wallet has test AVAX to pay for transaction fees:
1. Visit the [Avalanche Faucet](https://faucet.avax.network/).
2. Select **Fuji** as the network.
3. Paste your C-Chain wallet address and click **Request AVAX**.
4. Confirm you receive `2.0 AVAX` in your MetaMask balance.

---

## 🛠️ Method 1: Deploying via Remix IDE (Recommended for Speedruns)

1. Open [Remix IDE](https://remix.ethereum.org/).
2. Under the file explorer, create 2 files:
   * `ERC8004AgentIdentity.sol` (paste contents from the repository `/contracts/ERC8004AgentIdentity.sol`)
   * `X402PaymentEscrow.sol` (paste contents from the repository `/contracts/X402PaymentEscrow.sol`)
3. **Compilation**:
   * Select Solidity compiler version **`0.8.20`** (or later, up to `0.8.24`).
   * Enable Optimization (e.g., Run count: 200).
   * Click **Compile contract**.
4. **Deployment**:
   * Navigate to the "Deploy & Run Transactions" panel.
   * Under "Environment", select **Injected Provider - MetaMask**.
   * Switch your MetaMask network to **Avalanche Fuji Testnet**.
   * Select **`ERC8004AgentIdentity`** from the contract dropdown and click **Deploy**. Approve the MetaMask popup.
5. **Deploy Payment Escrow (`X402PaymentEscrow`)**:
   * Select the **`X402PaymentEscrow`** contract.
   * Provide the address of the newly deployed `ERC8004AgentIdentity` registry (or your Manager Agent Oracle signer contract) as the constructor parameter `_managerAgent`.
   * Click **Deploy** and confirm on MetaMask.

---

## 📦 Method 2: Deployment via Hardhat

Create or edit your local `hardhat.config.ts`:

```typescript
import { HardhatUserConfig } from "hardhat/config";
import "@nomicfoundation/hardhat-toolbox";
import * as dotenv from "dotenv";

dotenv.config();

const PRIVATE_KEY = process.env.PRIVATE_KEY || "";

const config: HardhatUserConfig = {
  solidity: "0.8.20",
  networks: {
    fuji: {
      url: "https://api.avax-test.network/ext/bc/C/rpc",
      chainId: 43113,
      accounts: PRIVATE_KEY ? [PRIVATE_KEY] : [],
    },
  },
};

export default config;
```

Run structural deployment scripts:

```bash
npx hardhat run scripts/deploy.ts --network fuji
```

---

## 🎯 Verification on Fuji Snowtrace

Verify the code on C-Chain Explorer to enable direct web interactions:

```bash
npx hardhat verify --network fuji <DEPLOYED_CONTRACT_ADDRESS> <CONSTRUCTOR_ARGUMENTS>
```

Your contracts will reflect as fully verified in open-source state!
