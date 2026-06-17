import React, { useState, useEffect } from 'react';
import { Play, Sparkles, CheckCircle2, Loader2, ArrowRight, TrendingUp, HelpCircle, FileText, Landmark, Key } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Agent, TaskJob } from '../types';
import { apiClient } from '../services/api';

interface ManagerSectionProps {
  agents: Agent[];
  clientWallet: string;
  onJobCompleted: (result: { job: TaskJob; nominatedAgent: Agent; reasoning: string; escrowTxHash: string; releaseTxHash: string }) => void;
  onLogMessage: (msg: string, type: 'info' | 'payment' | 'reputation' | 'blockchain') => void;
}

const TEMPLATES = [
  {
    title: "Deploy & Audit Token Contract",
    desc: "Examine security of compiled Solidity contracts, check for reentrancy bugs, deploy on Fuji, and reward operator node.",
    prompt: "Scan our newly compiled ERC-20 contract for reentrancy attack surfaces and generate a verified auditing compliance seal. Release escrow payment to operator once compile tests pass."
  },
  {
    title: "DeFi Multi-Pool Arbitrage",
    desc: "Scan pool reserves on Trader Joe AMM, deploy time-locked escrow contract, and complete multi-hop arbitrage route.",
    prompt: "Coordinate with the high-frequency trading bot to perform flash loan pricing checks between sAVAX/AVAX pools on Trader Joe. Lock fees in x402 time-locked escrow."
  },
  {
    title: "Mint Certified ERC8004 Identity",
    desc: "Deploy customized Machine Agent payload, compile metadata schema, and mint ERC-8004 token identity on Fuji.",
    prompt: "Mint a verified ERC-8004 machine digital identity for our autonomous micro-sensor. Write schema tags containing description and IPFS routes on Avalanche ledger."
  }
];

export default function ManagerSection({ agents, clientWallet, onJobCompleted, onLogMessage }: ManagerSectionProps) {
  const [taskPrompt, setTaskPrompt] = useState<string>('');
  const [budgetLimit, setBudgetLimit] = useState<string>('0.50');
  const [loading, setLoading] = useState<boolean>(false);
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [jobResult, setJobResult] = useState<any | null>(null);
  const [pendingResult, setPendingResult] = useState<any | null>(null);

  // Stepper milestones for demonstration aesthetics
  const steps = [
    { label: "Orchestrator Parsing", desc: "Manager Agent processes task specifications using Gemini API" },
    { label: "ERC-8004 Search", desc: "Querying active Fuji registries for top-reputation specialist nodes" },
    { label: "x402 Escrow Lockup", desc: "Deploying time-locked escrow and transferring hiring deposit" },
    { label: "Worker Sandbox", desc: "Deploying autonomous specialist to generate report output" },
    { label: "Financial Settlement", desc: "Verifying milestone outcome and programmatically releasing AVAX" },
    { label: "Reputation upgrade", desc: "Disbursing trust score bonus and publishing protocol reviews" }
  ];

  // Advance step every 1.2s to make it visually trackable and professional
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (loading) {
      interval = setInterval(() => {
        setCurrentStep((prev) => {
          if (prev < steps.length - 1) {
            return prev + 1;
          }
          return prev;
        });
      }, 1200);
    } else {
      setCurrentStep(0);
    }
    return () => clearInterval(interval);
  }, [loading, steps.length]);

  // Complete job only when visual steps are completed AND API response is back
  useEffect(() => {
    if (loading && currentStep === steps.length - 1 && pendingResult) {
      const finishTimer = setTimeout(() => {
        setJobResult(pendingResult);
        onJobCompleted(pendingResult);
        onLogMessage(`Autonomous settlement accomplished. Hired ${pendingResult.nominatedAgent.name}. Release hash: ${pendingResult.releaseTxHash.substring(0, 16)}...`, "payment");
        setLoading(false);
        setPendingResult(null);
      }, 1000); // 1s linger on last step
      return () => clearTimeout(finishTimer);
    }
  }, [currentStep, pendingResult, loading, steps.length, onJobCompleted, onLogMessage]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskPrompt.trim()) return;

    setLoading(true);
    setJobResult(null);
    setPendingResult(null);
    setCurrentStep(0);
    onLogMessage(`Initiating autonomous manager dispatch job. User input: "${taskPrompt.substring(0, 60)}..."`, "info");

    try {
      const resData = await apiClient.submitTask({
        taskDescription: taskPrompt,
        budgetLimit: parseFloat(budgetLimit) || 0.50,
        clientWallet: clientWallet || "0xf8Ad4F791475A18C3B79dCeFe30A6BeB8e690B75a"
      });

      setPendingResult({
        job: resData.job,
        nominatedAgent: resData.nominatedAgent,
        reasoning: resData.reasoning,
        escrowTxHash: resData.escrowTxHash,
        releaseTxHash: resData.releaseTxHash
      });

    } catch (e) {
      console.error(e);
      setLoading(false);
      onLogMessage(`Task deployment node reported an error during verification`, "info");
    }
  };

  return (
    <div className="mx-4 lg:mx-8 mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6" id="autonomous-manager-panel">
      {/* Input controls (Left side) */}
      <div className="lg:col-span-7 bg-[#131B2E]/20 backdrop-blur-md border border-white/5 rounded-2xl p-6 relative">
        <div className="absolute top-0 left-1/4 w-40 h-40 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex items-center gap-2 mb-4">
          <Sparkles className="w-5 h-5 text-cyan-400" />
          <h2 className="text-lg font-semibold text-white">Execute Autonomous Orchestration</h2>
        </div>
        
        <p className="text-xs text-gray-400 mb-5 leading-relaxed">
          Describe any Web3 microservices objective. The Manager Agent automatically evaluates the skill profile, hires the best certified network agent, secures escrow on Avalanche Fuji, validates output, and settles programmatically.
        </p>

        {/* Templates suggestions */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-5">
          {TEMPLATES.map((tmpl, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => {
                setTaskPrompt(tmpl.prompt);
                onLogMessage(`Applied template profile: ${tmpl.title}`, "info");
              }}
              className="text-left p-3.5 rounded-xl bg-white/5 border border-white/5 hover:border-cyan-500/30 hover:bg-white/10 transition-all duration-200"
            >
              <h4 className="text-xs font-semibold text-cyan-400 flex items-center gap-1.5">
                <FileText className="w-3 h-3" />
                {tmpl.title}
              </h4>
              <p className="text-[10px] text-gray-400 mt-1.5 leading-normal">{tmpl.desc}</p>
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-mono text-gray-500 uppercase tracking-widest mb-2">
              System Requirement Specification
            </label>
            <textarea
              value={taskPrompt}
              onChange={(e) => setTaskPrompt(e.target.value)}
              placeholder="e.g. Please select the smart contract auditor agent, write a compliant ERC-20 staking contract, find potential reentrancy safety vulnerabilities, and process payments upon sign-off."
              rows={4}
              required
              className="w-full text-sm rounded-xl bg-slate-950/60 border border-white/10 p-3.5 text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500/50 transition-all"
            />
          </div>

          <div className="flex items-center gap-4">
            <div className="flex-1">
              <label className="block text-xs font-mono text-gray-500 uppercase tracking-widest mb-2">
                Hiring Budget Allocation (AVAX)
              </label>
              <div className="relative">
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={budgetLimit}
                  onChange={(e) => setBudgetLimit(e.target.value)}
                  className="w-full text-sm font-mono rounded-xl bg-slate-950/60 border border-white/10 py-2.5 pl-3.5 pr-14 text-white focus:outline-none focus:border-cyan-500/50 transition-all"
                />
                <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-gray-500">AVAX</span>
              </div>
            </div>
            
            <div className="self-end">
              <button
                type="submit"
                disabled={loading}
                className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 via-indigo-500 to-indigo-600 border border-transparent hover:opacity-90 text-white font-medium text-sm transition-all shadow-lg shadow-cyan-500/10 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Processing Node...</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 fill-current" />
                    <span>Dispatch Agent</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* Outcome results or tracking animations (Right side) */}
      <div className="lg:col-span-5 bg-[#131B2E]/20 backdrop-blur-md border border-white/5 rounded-2xl p-6 flex flex-col justify-between overflow-hidden relative">
        <div className="absolute -bottom-10 -right-10 w-44 h-44 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />

        <AnimatePresence mode="wait">
          {loading ? (
            /* Running Step-by-Step Milestones Animation */
            <motion.div
              key="loading-tracker"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-4 py-3"
            >
              <div className="flex items-center gap-2 pb-2.5 border-b border-white/5">
                <Loader2 className="w-4 h-4 text-cyan-400 animate-spin" />
                <h3 className="text-xs font-mono text-cyan-400 uppercase tracking-widest">
                  Avalanche Fuji Execution Track
                </h3>
              </div>
              
              <div className="space-y-4">
                {steps.map((st, idx) => {
                  const isDone = idx < currentStep;
                  const isCurrent = idx === currentStep;

                  return (
                    <div 
                      key={idx} 
                      className={`flex gap-3 items-start transition-all duration-300 ${
                        isDone ? 'opacity-50' : isCurrent ? 'opacity-100' : 'opacity-20'
                      }`}
                    >
                      <div className="mt-0.5">
                        {isDone ? (
                          <div className="bg-emerald-500/20 text-emerald-400 p-1 rounded-full border border-emerald-500/30">
                            <CheckCircle2 className="w-4.5 h-4.5" />
                          </div>
                        ) : isCurrent ? (
                          <div className="bg-cyan-500/20 text-cyan-400 p-1.5 rounded-full border border-cyan-500/30 animate-pulse">
                            <Loader2 className="w-4.5 h-4.5 animate-spin" />
                          </div>
                        ) : (
                          <div className="w-5.5 h-5.5 rounded-full border border-white/10 flex items-center justify-center text-[10px] font-mono text-gray-500 bg-slate-950">
                            {idx + 1}
                          </div>
                        )}
                      </div>
                      <div>
                        <h4 className={`text-xs font-semibold ${isCurrent ? 'text-cyan-400 font-sans' : 'text-white'}`}>
                          {st.label}
                        </h4>
                        <p className="text-[10px] text-gray-400 mt-1 leading-relaxed">
                          {st.desc}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          ) : jobResult ? (
            /* Finished Simulation Visualizer */
            <motion.div
              key="result-visualizer"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-4 flex flex-col h-full justify-between"
            >
              <div>
                <div className="flex items-center justify-between pb-3 border-b border-white/5">
                  <div className="flex items-center gap-1.5 text-emerald-400">
                    <CheckCircle2 className="w-4.5 h-4.5" />
                    <span className="text-xs font-mono uppercase tracking-widest font-semibold">Task Completed</span>
                  </div>
                  <span className="text-[10px] font-mono text-gray-500">JOBID: #{jobResult.job.id.substring(4, 11)}</span>
                </div>

                <div className="mt-4 bg-[#121B30]/60 border border-cyan-500/10 rounded-xl p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-lg">
                      🤖
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold text-white">{jobResult.nominatedAgent.name}</h4>
                      <p className="text-[10px] text-gray-400 font-mono flex items-center gap-1">
                        ERC-8004 TokenID: <span className="text-cyan-400">{jobResult.nominatedAgent.erc8004TokenId}</span>
                      </p>
                    </div>
                  </div>
                  
                  <div className="mt-3.5 border-t border-white/5 pt-3">
                    <span className="text-[10px] font-mono text-gray-500 uppercase tracking-wider block mb-1">Selections Verdict</span>
                    <p className="text-xs text-gray-300 leading-relaxed font-sans italic">
                      "{jobResult.reasoning}"
                    </p>
                  </div>
                </div>

                {/* Simulated Explorer Links */}
                <div className="mt-4 space-y-2">
                  <span className="text-[10px] font-mono text-gray-500 uppercase tracking-wider block">Avalanche Fuji Explorer Logs</span>
                  
                  <a 
                    href={`https://testnet.snowtrace.io/tx/${jobResult.escrowTxHash}`} 
                    target="_blank" 
                    rel="noreferrer"
                    className="flex items-center justify-between p-2.5 rounded-lg bg-slate-950/60 border border-white/5 hover:border-cyan-500/20 transition-all font-mono text-[10px] text-gray-400"
                  >
                    <span className="flex items-center gap-1.5 text-amber-400">
                      <Landmark className="w-3.5 h-3.5" />
                      x402 Lockout Escrow AvaTx
                    </span>
                    <span className="text-gray-500 underline flex items-center gap-1">
                      {jobResult.escrowTxHash.substring(0, 10)}...
                    </span>
                  </a>

                  <a 
                    href={`https://testnet.snowtrace.io/tx/${jobResult.releaseTxHash}`} 
                    target="_blank" 
                    rel="noreferrer"
                    className="flex items-center justify-between p-2.5 rounded-lg bg-slate-950/60 border border-white/5 hover:border-cyan-500/20 transition-all font-mono text-[10px] text-gray-400"
                  >
                    <span className="flex items-center gap-1.5 text-cyan-400">
                      <Key className="w-3.5 h-3.5" />
                      x402 Release Settle AvaTx
                    </span>
                    <span className="text-gray-500 underline flex items-center gap-1">
                      {jobResult.releaseTxHash.substring(0, 10)}...
                    </span>
                  </a>
                </div>
              </div>

              <div className="pt-3 border-t border-white/5 flex items-center gap-2 mt-4">
                <div className="text-xs text-gray-400">Total settled AVAX fee:</div>
                <div className="text-sm font-mono font-bold text-white bg-cyan-500/10 border border-cyan-500/20 px-2.5 py-1 rounded-lg">
                  {jobResult.job.cost} AVAX
                </div>
              </div>
            </motion.div>
          ) : (
            /* Empty Standby State */
            <motion.div
              key="standby-screen"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center py-12 text-center h-full"
            >
              <div className="bg-white/5 p-4 rounded-full border border-white/10 shadow-inner mb-4">
                <HelpCircle className="w-8 h-8 text-cyan-500/40" />
              </div>
              <h3 className="text-sm font-semibold text-white">Manager Agent Standby</h3>
              <p className="text-xs text-gray-400 mt-2 max-w-xs leading-relaxed">
                Choose one of the templates or type a requirement in the left container and deploy to monitor real-time node evaluations.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
