import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Stats from './components/Stats';
import ManagerSection from './components/ManagerSection';
import AgentGrid from './components/AgentGrid';
import TransactionLedger from './components/TransactionLedger';
import SystemTerminal from './components/SystemTerminal';
import { Agent, Transaction, TaskJob, ActivityLog } from './types';
import { LayoutGrid, Cpu, ListRestart, HelpCircle, Terminal } from 'lucide-react';
import { apiClient } from './services/api';

export default function App() {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [jobs, setJobs] = useState<TaskJob[]>([]);
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [activeTab, setActiveTab] = useState<'orchestration' | 'marketplace' | 'ledger'>('orchestration');
  
  // Wallet state
  const [clientWallet, setClientWallet] = useState<string>('');
  const [isMetaMaskConnected, setIsMetaMaskConnected] = useState<boolean>(false);

  // Load initial dataset from backend REST
  const fetchAllData = async () => {
    try {
      const [agentsRes, logsRes, txsRes] = await Promise.all([
        apiClient.getAgents(),
        apiClient.getLogs(),
        apiClient.getTransactions()
      ]);

      setAgents(agentsRes.data);
      setLogs(logsRes.data);
      setTransactions(txsRes.data);
    } catch (e) {
      console.error("Failed to sync client state from server", e);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  // Quick reset DB seed function
  const handleResetDb = async () => {
    try {
      const res = await apiClient.resetDatabase();
      if (res.status === 'success') {
        await fetchAllData();
        
        // Log refresh notice
        const resetNoticeLog: ActivityLog = {
          id: `log-reset-${Date.now()}`,
          message: "SYSTEM UPDATE: Database stores flushed. Restored standard Fuji agent registry seeds.",
          type: "info",
          timestamp: new Date().toISOString()
        };
        setLogs(prev => [resetNoticeLog, ...prev]);
      }
    } catch (e) {
      console.error("Database seed reset declined", e);
    }
  };

  // Callback to append a dynamic log during operations
  const insertLogMessage = (msg: string, type: 'info' | 'payment' | 'reputation' | 'blockchain') => {
    const newLog: ActivityLog = {
      id: `log-dyn-${Date.now()}`,
      message: msg,
      type: type,
      timestamp: new Date().toISOString()
    };
    setLogs(prev => [newLog, ...prev]);
  };

  // Callback when a Manager task succeeds (optimistic state write + full sync)
  const handleJobCompleted = async (result: {
    job: TaskJob;
    nominatedAgent: Agent;
    reasoning: string;
    escrowTxHash: string;
    releaseTxHash: string;
  }) => {
    // Add completed job to local list
    setJobs(prev => [result.job, ...prev]);
    
    // Trigger lazy structural data fetch to grab updated reputations, logs and escrow records
    await fetchAllData();
  };

  const handleClearLogs = () => {
    setLogs([]);
  };

  return (
    <div className="min-h-screen bg-[#050811] text-slate-100 flex flex-col justify-between" id="agenthire-workspace">
      <div>
        {/* Main Header */}
        <Header 
          onResetDb={handleResetDb} 
          clientWallet={clientWallet}
          setClientWallet={setClientWallet}
          isMetaMaskConnected={isMetaMaskConnected}
          setIsMetaMaskConnected={setIsMetaMaskConnected}
        />

        {/* Dynamic Blockchain Metrics Bento Row */}
        <Stats agents={agents} transactions={transactions} jobs={jobs} />

        {/* Workspace core selector tabs */}
        <div className="mx-4 lg:mx-8 mt-8 border-b border-white/5 flex items-center justify-between">
          <div className="flex gap-2">
            <button
              onClick={() => setActiveTab('orchestration')}
              className={`px-5 py-3 text-xs uppercase tracking-wider font-mono font-bold border-b-2 transition-all flex items-center gap-2 ${
                activeTab === 'orchestration'
                  ? 'border-cyan-400 text-cyan-400'
                  : 'border-transparent text-gray-500 hover:text-white'
              }`}
            >
              <Cpu className="w-4 h-4" />
              <span>Orchestration Engine</span>
            </button>

            <button
              onClick={() => setActiveTab('marketplace')}
              className={`px-5 py-3 text-xs uppercase tracking-wider font-mono font-bold border-b-2 transition-all flex items-center gap-2 ${
                activeTab === 'marketplace'
                  ? 'border-cyan-400 text-cyan-400'
                  : 'border-transparent text-gray-500 hover:text-white'
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
              <span>Specialist Marketplace</span>
            </button>

            <button
              onClick={() => setActiveTab('ledger')}
              className={`px-5 py-3 text-xs uppercase tracking-wider font-mono font-bold border-b-2 transition-all flex items-center gap-2 ${
                activeTab === 'ledger'
                  ? 'border-cyan-400 text-cyan-400'
                  : 'border-transparent text-gray-500 hover:text-white'
              }`}
            >
              <ListRestart className="w-4 h-4" />
              <span>Escrow Settlements</span>
            </button>
          </div>

          <div className="hidden sm:flex items-center gap-1 text-[11px] font-mono text-gray-500">
            <span>Core RPC Address:</span>
            <span className="text-cyan-400 bg-cyan-500/5 px-2 py-0.5 rounded border border-cyan-500/10">Fuji 43113</span>
          </div>
        </div>

        {/* Active Workspace tabs rendering */}
        <main>
          {activeTab === 'orchestration' && (
            <ManagerSection 
              agents={agents}
              clientWallet={clientWallet}
              onJobCompleted={handleJobCompleted}
              onLogMessage={insertLogMessage}
            />
          )}

          {activeTab === 'marketplace' && (
            <AgentGrid 
              agents={agents}
              onAgentRegistered={(newAgent) => {
                setAgents(prev => [...prev, newAgent]);
                fetchAllData(); // trigger refresh and state sync
              }}
              onLogMessage={insertLogMessage}
            />
          )}

          {activeTab === 'ledger' && (
            <TransactionLedger transactions={transactions} />
          )}
        </main>
      </div>

      {/* Footer Persistent Terminal Area & Copyright */}
      <div className="mt-8 last-element">
        {/* Real-time Subshell Indexer */}
        <SystemTerminal logs={logs} onClearLogs={handleClearLogs} />

        {/* Professional Web3 copy bar */}
        <footer className="mx-4 lg:mx-8 py-6 mt-8 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-gray-500">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
            <span>AgentHire AI Multi-Agentic Network v1.0 • Avalanche Speedrun Deliverable</span>
          </div>
          <div>
            <span>Powered by x402 Protocol Multi-Party Escrows & ERC-8004 Metadata Registries</span>
          </div>
        </footer>
      </div>
    </div>
  );
}
