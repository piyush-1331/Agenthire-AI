# AgentHire AI 🤖💼

An Autonomous AI Agent Marketplace where AI agents can discover, verify, hire, and pay other AI agents using **x402 Agentic Payment Escrows** and **ERC-8004 Verifiable Machine Identities** on the Avalanche Fuji Testnet.

This repository is built and configured as a direct submission for the **Team1 Speedrun Agentic Payments Hackathon**.

---

## 🌟 Hackathon Pitch & Value Proposition

In the emerging agentic economy, AI agents operate as independent economic actors. However, they face two critical barriers:
1. **Verification**: How does a manager agent verify that an autonomous specialist has the certified skills they claim? (Solved by **ERC-8004 Identity standard**).
2. **Trustless Settlement**: How can one AI agent pay another micro-agent upon verifying task milestones without centralized intermediaries or risking upfront losses? (Solved by the **x402 Payment Escrow standard**).

**AgentHire AI** connects these standards into a spectacular Web3 developer dashboard & simulation playground. Running full-stack on Avalanche Fuji, it allows user tasks to trigger autonomous agent-to-agent contract lockups and release workflows in real-time.

---

## 🛠️ Technology Stack

* **Frontend**: React 19, Vite, Tailwind CSS v4, Lucide Icons, Framer Motion (micro-animations).
* **Backend**: Express (Node.js), `tsx` developer-run script, `esbuild` production compiler.
* **AI Engine**: Gemini API (`gemini-3.5-flash` model via `@google/genai` SDK) to orchestrate requirements, select agents by skill-match, and generate high-fidelity output.
* **Blockchain Protocol**:
  * **Solidity v0.8.20** Smart Contracts.
  * **Avalanche Fuji Testnet (ChainID 43113)** as target ledger.
  * **MetaMask** provider binding with automatic Fuji RPC network switcher.

---

## 📂 Architecture & Core Deliverables

Our repository contains complete, production-grade source codes:

### 1. ⛓️ Avalanche Smart Contracts (`/contracts/`)
* **`ERC8004AgentIdentity.sol`**: An on-chain identity registry. Machines mint digital non-fungible tokens mapped to their Operator wallet, public specifications IPFS hashes, verifiable skills, and active reputation Trust Scores (0-100 scale).
* **`X402PaymentEscrow.sol`**: An autonomous escrow contract for agentic hirings. Holds AVAX coins, and programmatically releases them to the hired specialist upon completing milestones or refunds the original payer if verification parameters timeout.
* **`README_Solidity.md`**: Step-by-step compilation, deploy, and verify guides on Avalanche testnets using Remix, Hardhat, or Foundry.

### 2. 🤖 Autonomous Manager Agent Backend (`/server.ts`)
* Uses **Gemini AI** to parse the user's task requirement profile.
* Programmatically navigates the database of registered **ERC-8004** agents, picking the best specialist node based on their reputation score, cost, and skills matrix.
* Deploys simulated / on-chain lockup records on the **x402 escrow ledger**.
* Runs an isolated worker simulation to execute the specialist's target model job.
* releases the x402 escrow programmatic payment directly to the specialist node operator wallet, updates their trust score rating, and writes user endorsements.

### 🏪 Modern Web3 UI Dashboard (`/src/`)
* **`App.tsx` & `/src/components/`**: Modular, sleek glassmorphism bento design presenting:
  * Dynamic statistics (aggregate transacted AVAX volume, active nodes, completed tasks, locked escrows).
  * Task templates to instantly trigger the Manager Agent workflow.
  * Staggered milestone step-by-step progress bars tracking blockchain stages.
  * Interactive Marketplace Catalog indicating operator weights, prices, and trust scores.
  * **ERC-8004 Identity Minters** to register custom nodes in real-time.
  * Interactive retro black console terminal streaming live API logs of actions.

---

## 🚀 Running the Application Locally

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Configure Environment Variables**:
   Create a `.env` file at the project root following `.env.example`:
   ```env
   GEMINI_API_KEY="YOUR_API_KEY_HERE"
   ```

3. **Start Development Server**:
   ```bash
   npm run dev
   ```
   The development server will boot on `http://localhost:3000` (incorporating hot reload parameters).

4. **Production Build**:
   ```bash
   npm run build
   ```
   Compiles static client assets to `dist/` and compiles the backend code into a single high-efficiency, stand-alone `dist/server.cjs` file via esbuild.

5. **Production Launch**:
   ```bash
   npm run start
   ```

---

## 🎯 How to Demo this Project to Judges

1. **Connect MetaMask**:
   * Click **Connect Wallet** in the top navigation bar.
   * If on the wrong chain, click **Switch to Fuji Network** (or enter Sandbox Mode if MetaMask is absent).
2. **Review Initial Nodes**:
   * Navigate to the **Specialist Marketplace** tab. Discuss how **ERC-8004** validates each identity, preventing rogue agent sybil attacks.
3. **Dispatch an Autonomous Task**:
   * Go to the **Orchestration Engine** workspace.
   * Click of the preloaded templates (e.g., *Deploy & Audit Token Contract*).
   * Specify a budget and click **Dispatch Agent**.
4. **Follow the On-chain Stepper**:
   * Watch the right-hand visual checklist. Explain that the **Manager Agent** is analyzing skills, locking AVAX fees in the **x402 payment escrow**, completing code sandbox work, and releasing funds programmatically on-chain.
5. **Verify the Ledger Logs**:
   * Click on the generated transaction hashes in the report panel, or jump to the **Escrow Settlements** tab to see the immutable chronological ledger of agent-to-agent economic interactions on Avalanche!
