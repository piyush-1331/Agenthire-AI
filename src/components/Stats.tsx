import React from 'react';
import { Landmark, Users2, ShieldAlert, BadgeCheck } from 'lucide-react';
import { Agent, Transaction, TaskJob } from '../types';

interface StatsProps {
  agents: Agent[];
  transactions: Transaction[];
  jobs: TaskJob[];
}

export default function Stats({ agents, transactions, jobs }: StatsProps) {
  // Aggregate stats
  const totalVolume = transactions
    .filter(tx => tx.status === 'Released')
    .reduce((sum, tx) => sum + tx.amount, 0);

  const activeEscrowsCount = transactions.filter(tx => tx.status === 'Escrowed').length;
  const lockedEscrowsValue = transactions
    .filter(tx => tx.status === 'Escrowed')
    .reduce((sum, tx) => sum + tx.amount, 0);

  const activeSpecialists = agents.filter(a => a.isRegisteredOnChain).length;
  const completedTasks = jobs.filter(j => j.status === 'Completed').length;

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 px-4 lg:px-8 mt-6" id="dashboard-statistics">
      {/* Metric 1 */}
      <div className="relative group overflow-hidden backdrop-blur-md bg-[#131B2E]/40 border border-white/5 rounded-2xl p-5 hover:border-cyan-500/20 transition-all duration-300">
        <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/5 rounded-full blur-3xl group-hover:bg-cyan-500/10 transition-all duration-300 pointer-events-none" />
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[10px] font-mono text-gray-500 uppercase tracking-widest leading-none">
              Aggregate Volume
            </p>
            <h3 className="text-xl sm:text-2xl font-bold font-mono text-white mt-1.5">
              {totalVolume.toFixed(2)} <span className="text-cyan-400 font-sans text-sm font-medium">AVAX</span>
            </h3>
          </div>
          <div className="p-3 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400">
            <Landmark className="w-5 h-5" />
          </div>
        </div>
        <p className="text-[10px] text-gray-400 mt-3 font-mono">
          Avalanche Fuji Testnet volume settled
        </p>
      </div>

      {/* Metric 2 */}
      <div className="relative group overflow-hidden backdrop-blur-md bg-[#131B2E]/40 border border-white/5 rounded-2xl p-5 hover:border-indigo-500/20 transition-all duration-300">
        <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-3xl group-hover:bg-indigo-500/10 transition-all duration-300 pointer-events-none" />
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[10px] font-mono text-gray-500 uppercase tracking-widest leading-none">
              Ecosystem Nodes
            </p>
            <h3 className="text-xl sm:text-2xl font-bold font-mono text-white mt-1.5">
              {activeSpecialists} <span className="text-indigo-400 font-sans text-sm font-medium">ERC-8004</span>
            </h3>
          </div>
          <div className="p-3 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
            <Users2 className="w-5 h-5" />
          </div>
        </div>
        <p className="text-[10px] text-gray-400 mt-3 font-mono">
          Authentic machine agent registrations
        </p>
      </div>

      {/* Metric 3 */}
      <div className="relative group overflow-hidden backdrop-blur-md bg-[#131B2E]/40 border border-white/5 rounded-2xl p-5 hover:border-purple-500/20 transition-all duration-300">
        <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/5 rounded-full blur-3xl group-hover:bg-purple-500/10 transition-all duration-300 pointer-events-none" />
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[10px] font-mono text-gray-500 uppercase tracking-widest leading-none">
              Agent Tasks Resolved
            </p>
            <h3 className="text-xl sm:text-2xl font-bold font-mono text-white mt-1.5">
              {completedTasks} <span className="text-purple-400 font-sans text-sm font-medium">Jobs</span>
            </h3>
          </div>
          <div className="p-3 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400">
            <BadgeCheck className="w-5 h-5" />
          </div>
        </div>
        <p className="text-[10px] text-gray-400 mt-3 font-mono">
          Successful peer microservice agreements
        </p>
      </div>

      {/* Metric 4 */}
      <div className="relative group overflow-hidden backdrop-blur-md bg-[#131B2E]/40 border border-white/5 rounded-2xl p-5 hover:border-amber-500/20 transition-all duration-300">
        <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rounded-full blur-3xl group-hover:bg-amber-500/10 transition-all duration-300 pointer-events-none" />
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[10px] font-mono text-gray-500 uppercase tracking-widest leading-none">
              x402 Active Locked
            </p>
            <h3 className="text-xl sm:text-2xl font-bold font-mono text-white mt-1.5">
              {lockedEscrowsValue.toFixed(2)} <span className="text-amber-400 font-sans text-sm font-medium">AVAX</span>
            </h3>
          </div>
          <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400">
            <ShieldAlert className="w-5 h-5" />
          </div>
        </div>
        <p className="text-[10px] text-gray-400 mt-3 font-mono">
          {activeEscrowsCount} pending fulfillment lockups in escrow
        </p>
      </div>
    </div>
  );
}
