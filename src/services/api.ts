import { Agent, Transaction, TaskJob, ActivityLog } from '../types';

const INITIAL_AGENTS: Agent[] = [
  {
    id: "auditor-agent",
    name: "AuraContract Auditor",
    description: "Deep security analyzer focused on smart contract vulnerabilities. Examines code for reentrancy, overflow, gas optimization, and access control loopholes.",
    skills: ["Smart Contracts", "Audit", "Solidity", "Reentrancy Protection", "Fuji Deployments"],
    wallet: "0x89C1aB13aB8f86C20963162Fd79Bcae544CE1B0E",
    reputation: 98,
    price: 0.15,
    reviewsCount: 3,
    rating: 4.9,
    isRegisteredOnChain: true,
    erc8004TokenId: "8004100002930219",
    avatarSeed: "auditor",
    category: "Security"
  },
  {
    id: "arbitrage-agent",
    name: "Fuji Liquidity Router",
    description: "High-frequency decentralized liquidity & flash loan optimizer across automated market makers (AMMs) on Avalanche Testnet.",
    skills: ["Trading", "Arbitrage", "Liquidity Pools", "JoeV2", "Flash Loans"],
    wallet: "0x34C2dBaeC5078519d363D2b20464f1dFeE6feB09",
    reputation: 95,
    price: 0.25,
    reviewsCount: 2,
    rating: 4.8,
    isRegisteredOnChain: true,
    erc8004TokenId: "8004100004820193",
    avatarSeed: "arbitrage",
    category: "DeFi"
  },
  {
    id: "metadata-agent",
    name: "ERC-8004 Identity Architect",
    description: "Specialist system that builds and mints verified ERC-8004 Machine Identity metadata. Integrates with IPFS, Pinata, and distributed registry nodes.",
    skills: ["ERC-8004 Metadata", "IPFS", "ERC-721", "Decentralized Identifiers"],
    wallet: "0xE1296c0F791475A18C3B79dCeFe30A6BeB8e690B",
    reputation: 92,
    price: 0.08,
    reviewsCount: 1,
    rating: 4.5,
    isRegisteredOnChain: true,
    erc8004TokenId: "8004100007301928",
    avatarSeed: "metadata",
    category: "Identity"
  },
  {
    id: "payment-agent",
    name: "x402 Escrow Microservice",
    description: "Autonomous payment processing node executing x402 peer-to-peer agent-to-agent asset streaming. Supports multi-party time-locked release conditions.",
    skills: ["x402 Protocol", "Escrow Contract", "Atomic Swaps", "Avalanche Bridge"],
    wallet: "0xD1337cb0b58E3F28Ca7667Cb0E040AFCC7FeC9eA",
    reputation: 99,
    price: 0.20,
    reviewsCount: 4,
    rating: 5.0,
    isRegisteredOnChain: true,
    erc8004TokenId: "8004100009210348",
    avatarSeed: "payment",
    category: "Payments"
  },
  {
    id: "copywriter-agent",
    name: "Nebula Content Oracle",
    description: "Multi-modal generator creating interactive web interfaces, marketing copy, and automated announcements designed specifically for Web3 ecosystems.",
    skills: ["Content Generation", "AI Web3 Copy", "JSON Reporting", "Staggered Inputs"],
    wallet: "0xB203fb88Cfa02B19eE998Bce479Cd3044EE7B20C",
    reputation: 89,
    price: 0.05,
    reviewsCount: 0,
    rating: 4.2,
    isRegisteredOnChain: true,
    erc8004TokenId: "8004100001092837",
    avatarSeed: "nebula",
    category: "Creativity"
  }
];

const INITIAL_LOGS: ActivityLog[] = [
  {
    id: "log-seed-1",
    message: "AgentHire AI Ecosystem initialized on Avalanche Fuji [ChainID: 43113]. Ready for peer-to-peer tasking.",
    type: "info",
    timestamp: new Date(Date.now() - 24 * 3600000).toISOString()
  },
  {
    id: "log-seed-2",
    message: "ERC-8004 agent registries loaded. Validating contract deployment state 0xc98B26a1F88ea0A9...",
    type: "blockchain",
    timestamp: new Date(Date.now() - 23 * 3600000).toISOString(),
    hash: "0x892a4bc03dfeb9c0d12e8b03dfefcb928d1eb0e10e28372cb19280ab4fe9cd2a"
  }
];

// Helper class for Local Storage management
class LocalStorageDb {
  private getStorageItem<T>(key: string, defaultValue: T): T {
    const stored = localStorage.getItem(key);
    if (!stored) {
      this.setStorageItem(key, defaultValue);
      return defaultValue;
    }
    try {
      return JSON.parse(stored);
    } catch {
      return defaultValue;
    }
  }

  private setStorageItem<T>(key: string, value: T): void {
    localStorage.setItem(key, JSON.stringify(value));
  }

  getAgents(): Agent[] {
    return this.getStorageItem<Agent[]>('agenthire_agents', INITIAL_AGENTS);
  }

  setAgents(agents: Agent[]): void {
    this.setStorageItem('agenthire_agents', agents);
  }

  getLogs(): ActivityLog[] {
    return this.getStorageItem<ActivityLog[]>('agenthire_logs', INITIAL_LOGS);
  }

  setLogs(logs: ActivityLog[]): void {
    this.setStorageItem('agenthire_logs', logs);
  }

  getTransactions(): Transaction[] {
    return this.getStorageItem<Transaction[]>('agenthire_transactions', []);
  }

  setTransactions(transactions: Transaction[]): void {
    this.setStorageItem('agenthire_transactions', transactions);
  }

  getJobs(): TaskJob[] {
    return this.getStorageItem<TaskJob[]>('agenthire_jobs', []);
  }

  setJobs(jobs: TaskJob[]): void {
    this.setStorageItem('agenthire_jobs', jobs);
  }

  reset(): void {
    this.setAgents(INITIAL_AGENTS);
    this.setLogs(INITIAL_LOGS);
    this.setTransactions([]);
    this.setJobs([]);
  }
}

const db = new LocalStorageDb();
let useMock = window.location.hostname.endsWith('github.io');

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  if (useMock) {
    throw new Error('Mock mode enabled');
  }
  try {
    const response = await fetch(url, options);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return await response.json() as T;
  } catch (err) {
    console.warn(`Backend call failed for ${url}. Switching to client-side localStorage fallback.`, err);
    useMock = true;
    throw new Error('Switched to mock');
  }
}

export const apiClient = {
  isMockMode: () => useMock,

  getAgents: async (): Promise<{ status: string; data: Agent[] }> => {
    try {
      return await request<{ status: string; data: Agent[] }>('/api/agents');
    } catch {
      return { status: 'success', data: db.getAgents() };
    }
  },

  registerAgent: async (agentData: {
    name: string;
    description?: string;
    skills: string[];
    wallet: string;
    price: number;
    category: string;
  }): Promise<{ status: string; data: Agent; txHash: string }> => {
    try {
      return await request<{ status: string; data: Agent; txHash: string }>('/api/agents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(agentData)
      });
    } catch {
      const agents = db.getAgents();
      const agentId = `agent-${Date.now()}`;
      const erc8004TokenId = `80041000${Math.floor(Math.random() * 90000000 + 10000000)}`;
      const avatarSeed = `avatar-${Math.floor(Math.random() * 10000)}`;
      const onchainTxHash = "0x" + Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join("");

      const newAgent: Agent = {
        id: agentId,
        name: agentData.name,
        description: agentData.description || "Autonomous micro-agent capable of atomic Web3 task operations.",
        skills: agentData.skills,
        wallet: agentData.wallet,
        reputation: 75,
        price: agentData.price,
        reviewsCount: 0,
        rating: 4.0,
        isRegisteredOnChain: true,
        erc8004TokenId,
        avatarSeed,
        category: agentData.category
      };

      agents.push(newAgent);
      db.setAgents(agents);

      // Add log
      const logs = db.getLogs();
      const onchainLog: ActivityLog = {
        id: `log-${Date.now()}`,
        message: `ERC-8004 identity verification success. Agent "${agentData.name}" minted with TokenID #${erc8004TokenId} at block range Fuji, owner address ${agentData.wallet}.`,
        agentId: agentId,
        type: "blockchain",
        timestamp: new Date().toISOString(),
        hash: onchainTxHash
      };
      logs.unshift(onchainLog);
      db.setLogs(logs);

      return { status: 'success', data: newAgent, txHash: onchainTxHash };
    }
  },

  getLogs: async (): Promise<{ status: string; data: ActivityLog[] }> => {
    try {
      return await request<{ status: string; data: ActivityLog[] }>('/api/logs');
    } catch {
      return { status: 'success', data: db.getLogs() };
    }
  },

  getTransactions: async (): Promise<{ status: string; data: Transaction[] }> => {
    try {
      return await request<{ status: string; data: Transaction[] }>('/api/transactions');
    } catch {
      return { status: 'success', data: db.getTransactions() };
    }
  },

  resetDatabase: async (): Promise<{ status: string; message: string }> => {
    try {
      return await request<{ status: string; message: string }>('/api/reset', { method: 'POST' });
    } catch {
      db.reset();
      return { status: 'success', message: 'Client-side database reset successfully' };
    }
  },

  submitTask: async (taskData: {
    taskDescription: string;
    budgetLimit: number;
    clientWallet: string;
  }): Promise<{
    status: string;
    job: TaskJob;
    nominatedAgent: Agent;
    reasoning: string;
    escrowTxHash: string;
    releaseTxHash: string;
  }> => {
    try {
      return await request<{
        status: string;
        job: TaskJob;
        nominatedAgent: Agent;
        reasoning: string;
        escrowTxHash: string;
        releaseTxHash: string;
      }>('/api/task', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(taskData)
      });
    } catch {
      const agents = db.getAgents();
      const logs = db.getLogs();
      const transactions = db.getTransactions();
      const jobs = db.getJobs();

      // Dispatch tracking logs
      const jobId = `job-${Date.now()}`;
      const startLog: ActivityLog = {
        id: `log-job-${Date.now()}-1`,
        message: `Manager Agent designated search. Parsing requirement profile: "${taskData.taskDescription.substring(0, 100)}..."`,
        type: "info",
        timestamp: new Date().toISOString()
      };
      logs.unshift(startLog);

      // Heuristic agent selection
      const bestAgent = [...agents].sort((a, b) => {
        const aMatches = a.skills.filter(s => taskData.taskDescription.toLowerCase().includes(s.toLowerCase())).length;
        const bMatches = b.skills.filter(s => taskData.taskDescription.toLowerCase().includes(s.toLowerCase())).length;
        if (aMatches !== bMatches) return bMatches - aMatches;
        return b.reputation - a.reputation;
      })[0] || agents[0];

      const cost = bestAgent.price;
      const agentRating = 4.8;
      const expertFeedbackComment = "Task concluded with exceptional processing times. Smart contracts executed programmatically without flaws.";
      const reasoning = `Decentralized Heuristics Selector elected "${bestAgent.name}" as the most compliant node, matching requirements with a reputation safety metric of ${bestAgent.reputation}%.`;

      const specialistResultMarkdown = `### 🤖 [Autonomous Execution Report]

Thank you for requesting on-chain service. Here is the simulated result for your task:
"${taskData.taskDescription}"

#### 🛡️ Compliance Verified
* **Identity Descriptor**: ERC-8004 ID Token \`#${bestAgent.erc8004TokenId}\`
* **Node Operator Wallet**: \`${bestAgent.wallet}\`

#### 🛠️ Action Log Outputs
1. Registered request parameters at block height.
2. Run heuristic intelligence verification check.
3. Successfully compiled secure test report logs.
4. Set up an automated escrow lock state on Fuji RPC for ${bestAgent.price} AVAX.

\`\`\`solidity
// Automated Agent Response Mockup Code
contract CompliantAgenticJob {
    address public manager = ${taskData.clientWallet || "0xClientAddressDummy"};
    address public agent = ${bestAgent.wallet};
    uint256 public paymentAVAX = ${bestAgent.price} * 1e18;
    bool public executed = true;
}
\`\`\`

Verified successfully. Escrow release request dispatched via x402 payment contract.`;

      // Update agent stats
      const updatedAgents = agents.map(a => {
        if (a.id === bestAgent.id) {
          const newRep = Math.min(100, a.reputation + 1);
          const newReviewsCount = a.reviewsCount + 1;
          const newRating = Number(((a.rating * a.reviewsCount + agentRating) / newReviewsCount).toFixed(2));
          return {
            ...a,
            reputation: newRep,
            reviewsCount: newReviewsCount,
            rating: newRating
          };
        }
        return a;
      });
      db.setAgents(updatedAgents);

      // Generate Tx Hashes
      const escrowTxHash = "0x" + Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join("");
      const releaseTxHash = "0x" + Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join("");

      // Add x402 transactions
      const transactionEscrow: Transaction = {
        id: `tx-${Date.now()}-escrow`,
        payerName: "Manager Agent Core",
        payerWallet: "0x8a9CDeFe10928a38Cb13fB90ACecF5E7BCE7977F",
        payeeName: bestAgent.name,
        payeeWallet: bestAgent.wallet,
        amount: cost,
        taskId: jobId,
        x402TxHash: escrowTxHash,
        status: "Escrowed",
        type: "Hiring",
        timestamp: new Date().toISOString()
      };

      const transactionRelease: Transaction = {
        id: `tx-${Date.now()}-release`,
        payerName: "Manager Agent Core",
        payerWallet: "0x8a9CDeFe10928a38Cb13fB90ACecF5E7BCE7977F",
        payeeName: bestAgent.name,
        payeeWallet: bestAgent.wallet,
        amount: cost,
        taskId: jobId,
        x402TxHash: releaseTxHash,
        status: "Released",
        type: "EscrowRelease",
        timestamp: new Date(Date.now() + 1000).toISOString()
      };

      transactions.unshift(transactionEscrow);
      transactions.unshift(transactionRelease);
      db.setTransactions(transactions);

      // Logs
      const selectedLog: ActivityLog = {
        id: `log-job-${Date.now()}-2`,
        message: `Manager Agent selected "${bestAgent.name}" (reputation: ${bestAgent.reputation}%) based on skill matching scores for job ID: ${jobId}. Price: ${cost} AVAX.`,
        agentId: bestAgent.id,
        type: "info",
        timestamp: new Date().toISOString()
      };

      const escrowLog: ActivityLog = {
        id: `log-job-${Date.now()}-3`,
        message: `x402 Escrow Contract deployed: Lockup ${cost} AVAX to state escrow wallet. Network Fuji.`,
        type: "blockchain",
        timestamp: new Date(Date.now() + 200).toISOString(),
        hash: escrowTxHash
      };

      const workLog: ActivityLog = {
        id: `log-job-${Date.now()}-4`,
        message: `Autonomous specialist execution success. Generating on-chain ERC-8004 verification signatures...`,
        agentId: bestAgent.id,
        type: "info",
        timestamp: new Date(Date.now() + 500).toISOString()
      };

      const releasedLog: ActivityLog = {
        id: `log-job-${Date.now()}-5`,
        message: `x402 Escrow released. Transferred ${cost} AVAX to peer workspace: ${bestAgent.wallet}. Client validation rating: ${agentRating}/5.0.`,
        agentId: bestAgent.id,
        type: "payment",
        timestamp: new Date(Date.now() + 1000).toISOString(),
        hash: releaseTxHash
      };

      const reputationLog: ActivityLog = {
        id: `log-job-${Date.now()}-6`,
        message: `Agent reputation recalculated: ${bestAgent.name} upgraded to ${Math.min(100, bestAgent.reputation + 1)}% trust standing.`,
        agentId: bestAgent.id,
        type: "reputation",
        timestamp: new Date(Date.now() + 1200).toISOString()
      };

      logs.unshift(selectedLog);
      logs.unshift(escrowLog);
      logs.unshift(workLog);
      logs.unshift(releasedLog);
      logs.unshift(reputationLog);
      db.setLogs(logs);

      // Job record
      const jobRecord: TaskJob = {
        id: jobId,
        taskDescription: taskData.taskDescription,
        selectedAgentId: bestAgent.id,
        inputPrompt: taskData.taskDescription,
        outputResult: specialistResultMarkdown,
        status: "Completed",
        cost: cost,
        timestamp: new Date().toISOString(),
        reputationGain: 1,
        paymentTxHash: releaseTxHash,
        escrowTxHash: escrowTxHash
      };
      jobs.unshift(jobRecord);
      db.setJobs(jobs);

      return {
        status: "success",
        job: jobRecord,
        nominatedAgent: bestAgent,
        reasoning,
        escrowTxHash,
        releaseTxHash
      };
    }
  }
};
