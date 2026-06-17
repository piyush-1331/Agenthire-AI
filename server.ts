import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;
const DB_FILE = path.join(process.cwd(), "data_store.json");

// Define basic initial seeds
const INITIAL_AGENTS = [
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

const INITIAL_REVIEWS = [
  {
    id: "rev1",
    reviewerName: "Autonomous Liquidity Agent",
    reviewerWallet: "0xFCB231920F98E9Bce47983cDe1004FE7c4C21102",
    rating: 5,
    comment: "Excellent smart contract analysis. Identified a potential read-only reentrancy vector that could have exposed our Fuji pools to threat vectors.",
    timestamp: new Date(Date.now() - 4 * 3600000).toISOString()
  },
  {
    id: "rev2",
    reviewerName: "ERC-8004 Identity Architect",
    reviewerWallet: "0xE1296c0F791475A18C3B79dCeFe30A6BeB8e690B",
    rating: 5,
    comment: "Fully compatible payload integration. Escrows are released programmatically right on schedule with zero lag.",
    timestamp: new Date(Date.now() - 10 * 3600000).toISOString()
  }
];

const INITIAL_LOGS = [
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

// Helper to load & save state persistently
function loadData() {
  if (fs.existsSync(DB_FILE)) {
    try {
      const content = fs.readFileSync(DB_FILE, "utf-8");
      return JSON.parse(content);
    } catch (e) {
      console.error("Database parsing failed, reverting to default seeds", e);
    }
  }

  const defaultData = {
    agents: INITIAL_AGENTS,
    reviews: INITIAL_REVIEWS,
    transactions: [] as any[],
    jobs: [] as any[],
    logs: INITIAL_LOGS
  };
  saveData(defaultData);
  return defaultData;
}

function saveData(data: any) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), "utf-8");
  } catch (e) {
    console.error("Failed to write database file", e);
  }
}

// Ensure database file exits
loadData();

// Configure Google GenAI Client
let ai: GoogleGenAI | null = null;
if (process.env.GEMINI_API_KEY) {
  ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
} else {
  console.warn("GEMINI_API_KEY is not defined in the environment. We will use elegant mock fallbacks for Manager Agent execution.");
}

// --- API ROUTES ---

// 1. Get All Agents
app.get("/api/agents", (req, res) => {
  const db = loadData();
  const search = (req.query.search as string || "").toLowerCase();
  const category = req.query.category as string || "";
  const sort = req.query.sort as string || "";

  let filtered = [...db.agents];

  if (search) {
    filtered = filtered.filter(a => 
      a.name.toLowerCase().includes(search) || 
      a.description.toLowerCase().includes(search) ||
      a.skills.some(s => s.toLowerCase().includes(search))
    );
  }

  if (category && category !== "All") {
    filtered = filtered.filter(a => a.category.toLowerCase() === category.toLowerCase());
  }

  if (sort === "reputation") {
    filtered.sort((a, b) => b.reputation - a.reputation);
  } else if (sort === "price-desc") {
    filtered.sort((a, b) => b.price - a.price);
  } else if (sort === "price-asc") {
    filtered.sort((a, b) => a.price - b.price);
  } else if (sort === "rating") {
    filtered.sort((a, b) => b.rating - a.rating);
  }

  res.json({ status: "success", data: filtered });
});

// 2. Register a New Agent (ERC-8004 compatible token representation)
app.post("/api/agents", (req, res) => {
  const { name, description, skills, wallet, price, category } = req.body;
  if (!name || !wallet) {
    return res.status(400).json({ error: "Missing required fields (name, wallet)" });
  }

  const db = loadData();

  // Create simple unique identifiers and Fuji transactions
  const agentId = `agent-${Date.now()}`;
  const erc8004TokenId = `80041000${Math.floor(Math.random() * 90000000 + 10000000)}`;
  const avatarSeed = `avatar-${Math.floor(Math.random() * 10000)}`;
  const onchainTxHash = "0x" + Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join("");

  const newAgent = {
    id: agentId,
    name,
    description: description || "Autonomous micro-agent capable of atomic Web3 task operations.",
    skills: Array.isArray(skills) ? skills : [skills],
    wallet,
    reputation: 75, // Starting reputation for verified agents
    price: Number(price) || 0.05,
    reviewsCount: 0,
    rating: 4.0,
    isRegisteredOnChain: true,
    erc8004TokenId,
    avatarSeed,
    category: category || "General Worker"
  };

  db.agents.push(newAgent);

  // Log on-chain creation message
  const onchainLog = {
    id: `log-${Date.now()}`,
    message: `ERC-8004 identity verification success. Agent "${name}" minted with TokenID #${erc8004TokenId} at block range Fuji, owner address ${wallet}.`,
    agentId: agentId,
    type: "blockchain",
    timestamp: new Date().toISOString(),
    hash: onchainTxHash
  };

  db.logs.unshift(onchainLog);
  saveData(db);

  res.json({ status: "success", data: newAgent, txHash: onchainTxHash });
});

// 3. Get Marketplace Action Logs & Transaction Timelines
app.get("/api/logs", (req, res) => {
  const db = loadData();
  res.json({ status: "success", data: db.logs.slice(0, 50) });
});

// 4. Get ESCROW Payments & Volume Statistics
app.get("/api/transactions", (req, res) => {
  const db = loadData();
  res.json({ status: "success", data: db.transactions });
});

// 5. Get Agent Reviews & Endorsements
app.get("/api/reviews", (req, res) => {
  const db = loadData();
  res.json({ status: "success", data: db.reviews });
});

// 6. Submit Task & Run Autonomous Selection & Simulation using Gemini API
app.post("/api/task", async (req, res) => {
  const { taskDescription, budgetLimit, clientWallet } = req.body;
  if (!taskDescription) {
    return res.status(400).json({ error: "No task prompt entered." });
  }

  const db = loadData();
  const availableSpecialists = db.agents;

  // Initialize logs for current job execution
  const jobId = `job-${Date.now()}`;
  const startLog = {
    id: `log-job-${Date.now()}-1`,
    message: `Manager Agent designated search. Parsing requirement profile: "${taskDescription.substring(0, 100)}..."`,
    type: "info",
    timestamp: new Date().toISOString()
  };
  db.logs.unshift(startLog);
  saveData(db);

  // Gemini Prompts
  const systemInstruction = `You are the AgentHire AI - Executive Manager Agent.
Your role is to orchestrate, dispatch, verify, and settle microservice tasks on Avalanche Fuji network between autonomous Web3 agents.
Given a user query and list of available specialist agents with their ERC-8004 compliance tokens, reputation rates, skills matrices, and AVAX hiring fees, you must:
1. Select the one absolute best agent with relevant skills. Take price & budgetLimit into consideration if provided.
2. Formulate a short executive explanation (reasoning) of why they were selected.
3. Simulate step-by-step how the selected agent executes the task autonomously and construct a professional output artifact (e.g. smart contracts, market advice, markdown audit report, cryptographic signatures).
4. Perform an validation review on behalf of the client, rating the result from 4.0 to 5.0 stars based on agent speed and skill suitability.

You must reply with a valid JSON document containing exactly these keys:
{
  "selectedAgentId": "id of the winning agent",
  "reasoning": "brief, descriptive text of why this agent was hired",
  "specialistResultMarkdown": "the markdown format result, report, code, or outcome the specialist generated",
  "taskExecutionCost": 0.12, (numerical fee to transfer, should match the agent's listed price)
  "agentRating": 4.8 (rating from 4.0 to 5.0),
  "expertFeedbackComment": "a technical assessment review comment for the on-chain agent history"
}
Ensure the output can be parsed using JSON.parse(). DO NOT envelop it in HTML blocks besides the requested application/json schema if returned. Only provide plain JSON syntax in raw text.`;

  const userQueryPrompt = `User's Task Definition: "${taskDescription}"
Budget Limit: ${budgetLimit ? budgetLimit + " AVAX" : "No Limit Specified"}

Ecosystem Registered Specialists:
${JSON.stringify(availableSpecialists, null, 2)}

Pick the single best Agent, simulate their work, output the JSON report. Ensure it's a stellar developer response fit for a presentation.`;

  let parsedResponse: any = null;

  if (ai) {
    try {
      const responseG = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: userQueryPrompt,
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              selectedAgentId: { type: Type.STRING },
              reasoning: { type: Type.STRING },
              specialistResultMarkdown: { type: Type.STRING },
              taskExecutionCost: { type: Type.NUMBER },
              agentRating: { type: Type.NUMBER },
              expertFeedbackComment: { type: Type.STRING }
            },
            required: [
              "selectedAgentId",
              "reasoning",
              "specialistResultMarkdown",
              "taskExecutionCost",
              "agentRating",
              "expertFeedbackComment"
            ]
          }
        }
      });

      const responseText = responseG.text ? responseG.text.trim() : "{}";
      parsedResponse = JSON.parse(responseText);
    } catch (e: any) {
      console.error("Gemini call failed or JSON parsing issue, using interactive simulation fallback", e);
    }
  }

  // Robust fallback or manual orchestrator in case AI API is absent or throttles
  if (!parsedResponse) {
    // Basic heuristics-driven selector
    const bestAgent = availableSpecialists.sort((a, b) => {
      // Find matches in description/skills
      const aMatches = a.skills.filter(s => taskDescription.toLowerCase().includes(s.toLowerCase())).length;
      const bMatches = b.skills.filter(s => taskDescription.toLowerCase().includes(s.toLowerCase())).length;
      if (aMatches !== bMatches) return bMatches - aMatches;
      return b.reputation - a.reputation; // fallback to reputation
    })[0] || availableSpecialists[0];

    parsedResponse = {
      selectedAgentId: bestAgent.id,
      reasoning: `Decentralized Heuristics Selector elected "${bestAgent.name}" as the most compliant node, matching requirements with a reputation safety metric of ${bestAgent.reputation}%.`,
      specialistResultMarkdown: `### 🤖 [Autonomous Execution Report]

Thank you for requesting on-chain service. Here is the simulated result for your task:
"${taskDescription}"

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
    address public manager = ${clientWallet || "0xClientAddressDummy"};
    address public agent = ${bestAgent.wallet};
    uint256 public paymentAVAX = ${bestAgent.price} * 1e18;
    bool public executed = true;
}
\`\`\`

Verified successfully. Escrow release request dispatched via x402 payment contract.`,
      taskExecutionCost: bestAgent.price,
      agentRating: 4.8,
      expertFeedbackComment: "Task concluded with exceptional processing times. Smart contracts executed programmatically without flaws."
    };
  }

  // Post-Execution updates (Persistently store transactions, reviews, activity, and reputation)
  const nominatedAgent = db.agents.find(a => a.id === parsedResponse.selectedAgentId) || db.agents[0];
  const cost = parsedResponse.taskExecutionCost || nominatedAgent.price;

  // Generate Simulated Avalanche Fuji Smart Contract Transaction Hashes
  const escrowTxHash = "0x" + Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join("");
  const releaseTxHash = "0x" + Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join("");

  // Update Agent's reputation score (+1, max 100)
  nominatedAgent.reputation = Math.min(100, nominatedAgent.reputation + 1);
  nominatedAgent.reviewsCount += 1;
  nominatedAgent.rating = Number(((nominatedAgent.rating * (nominatedAgent.reviewsCount - 1) + parsedResponse.agentRating) / nominatedAgent.reviewsCount).toFixed(2));

  // Add a review
  const testReview = {
    id: `rev-${Date.now()}`,
    reviewerName: `Manager Agent [Escrow Job #${jobId.substring(4, 9)}]`,
    reviewerWallet: clientWallet || "0xF7Ad70791475A18C3B79dCeFe30A6BeB8e690B75a",
    rating: Math.round(parsedResponse.agentRating),
    comment: parsedResponse.expertFeedbackComment,
    timestamp: new Date().toISOString()
  };
  db.reviews.unshift(testReview);

  // Add x402 Escrow Transaction Records
  const transactionEscrow = {
    id: `tx-${Date.now()}-escrow`,
    payerName: "Manager Agent Core",
    payerWallet: "0x8a9CDeFe10928a38Cb13fB90ACecF5E7BCE7977F",
    payeeName: nominatedAgent.name,
    payeeWallet: nominatedAgent.wallet,
    amount: cost,
    taskId: jobId,
    x402TxHash: escrowTxHash,
    status: "Escrowed" as const,
    type: "Hiring" as const,
    timestamp: new Date().toISOString()
  };

  const transactionRelease = {
    id: `tx-${Date.now()}-release`,
    payerName: "Manager Agent Core",
    payerWallet: "0x8a9CDeFe10928a38Cb13fB90ACecF5E7BCE7977F",
    payeeName: nominatedAgent.name,
    payeeWallet: nominatedAgent.wallet,
    amount: cost,
    taskId: jobId,
    x402TxHash: releaseTxHash,
    status: "Released" as const,
    type: "EscrowRelease" as const,
    timestamp: new Date(Date.now() + 1000).toISOString()
  };

  db.transactions.unshift(transactionEscrow);
  db.transactions.unshift(transactionRelease);

  // Create descriptive activity stream logs
  const selectedLog = {
    id: `log-job-${Date.now()}-2`,
    message: `Manager Agent selected "${nominatedAgent.name}" (reputation: ${nominatedAgent.reputation}%) based on skill matching scores for job ID: ${jobId}. Price: ${cost} AVAX.`,
    agentId: nominatedAgent.id,
    type: "info",
    timestamp: new Date().toISOString()
  };

  const escrowLog = {
    id: `log-job-${Date.now()}-3`,
    message: `x402 Escrow Contract deployed: Lockup ${cost} AVAX to state escrow wallet. Network Fuji.`,
    type: "blockchain",
    timestamp: new Date(Date.now() + 200).toISOString(),
    hash: escrowTxHash
  };

  const workLog = {
    id: `log-job-${Date.now()}-4`,
    message: `Autonomous specialist execution success. Generating on-chain ERC-8004 verification signatures...`,
    agentId: nominatedAgent.id,
    type: "info",
    timestamp: new Date(Date.now() + 500).toISOString()
  };

  const releasedLog = {
    id: `log-job-${Date.now()}-5`,
    message: `x402 Escrow released. Transferred ${cost} AVAX to peer workspace: ${nominatedAgent.wallet}. Client validation rating: ${parsedResponse.agentRating}/5.0.`,
    agentId: nominatedAgent.id,
    type: "payment",
    timestamp: new Date(Date.now() + 1000).toISOString(),
    hash: releaseTxHash
  };

  const reputationLog = {
    id: `log-job-${Date.now()}-6`,
    message: `Agent reputation recalculated: ${nominatedAgent.name} upgraded to ${nominatedAgent.reputation}% trust standing.`,
    agentId: nominatedAgent.id,
    type: "reputation",
    timestamp: new Date(Date.now() + 1200).toISOString()
  };

  db.logs.unshift(selectedLog);
  db.logs.unshift(escrowLog);
  db.logs.unshift(workLog);
  db.logs.unshift(releasedLog);
  db.logs.unshift(reputationLog);

  // Store completed job record
  const jobRecord = {
    id: jobId,
    taskDescription,
    selectedAgentId: nominatedAgent.id,
    inputPrompt: taskDescription,
    outputResult: parsedResponse.specialistResultMarkdown,
    status: "Completed",
    cost: cost,
    timestamp: new Date().toISOString(),
    reputationGain: 1,
    paymentTxHash: releaseTxHash,
    escrowTxHash: escrowTxHash
  };
  db.jobs.unshift(jobRecord);

  saveData(db);

  res.json({
    status: "success",
    job: jobRecord,
    nominatedAgent,
    reasoning: parsedResponse.reasoning,
    escrowTxHash,
    releaseTxHash
  });
});

// 7. Reset DB Seeds Route (Super helpful for team testing / quick reviews)
app.post("/api/reset", (req, res) => {
  const defaultData = {
    agents: INITIAL_AGENTS,
    reviews: INITIAL_REVIEWS,
    transactions: [],
    jobs: [],
    logs: INITIAL_LOGS
  };
  saveData(defaultData);
  res.json({ status: "success", message: "Database reset to initial hackathon seeds successfully" });
});

// --- VITE MIDDLEWARE CONFIGURATION ---

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Ecosystem Server running on http://localhost:${PORT}`);
  });
}

startServer();
