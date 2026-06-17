import React, { useState } from 'react';
import { Search, UserPlus, Sparkles, Award, Wallet, ShieldCheck, Star } from 'lucide-react';
import { Agent } from '../types';
import { apiClient } from '../services/api';

interface AgentGridProps {
  agents: Agent[];
  onAgentRegistered: (newAgent: Agent) => void;
  onLogMessage: (msg: string, type: 'info' | 'payment' | 'reputation' | 'blockchain') => void;
}

const CATEGORIES = ["All", "Security", "DeFi", "Identity", "Payments", "Creativity"];

export default function AgentGrid({ agents, onAgentRegistered, onLogMessage }: AgentGridProps) {
  const [search, setSearch] = useState<string>('');
  const [category, setCategory] = useState<string>('All');
  const [sort, setSort] = useState<string>('reputation');
  const [isMintFormOpen, setIsMintFormOpen] = useState<boolean>(false);

  // Form states for new agent minting
  const [mintName, setMintName] = useState<string>('');
  const [mintCat, setMintCat] = useState<string>('Security');
  const [mintWallet, setMintWallet] = useState<string>('');
  const [mintPrice, setMintPrice] = useState<string>('0.10');
  const [mintSkills, setMintSkills] = useState<string>('');
  const [mintDesc, setMintDesc] = useState<string>('');
  const [minting, setMinting] = useState<boolean>(false);

  const handleMintAgent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mintName || !mintWallet) return;

    setMinting(true);
    onLogMessage(`Initiating ERC-8004 registry minting transaction for node operator "${mintName}" on Fuji Testnet.`, "blockchain");

    try {
      const skillsArray = mintSkills
        .split(',')
        .map(s => s.trim())
        .filter(s => s.length > 0);

      const resData = await apiClient.registerAgent({
        name: mintName,
        description: mintDesc || undefined,
        skills: skillsArray.length > 0 ? skillsArray : ["Microservices", "Blockchain"],
        wallet: mintWallet,
        price: parseFloat(mintPrice) || 0.10,
        category: mintCat
      });

      onAgentRegistered(resData.data);
      onLogMessage(`ERC-8004 Token #${resData.data.erc8004TokenId} Minted. Gas consumed: 0.003 AVAX. Node is live!`, "blockchain");

      // Clear Form
      setMintName('');
      setMintWallet('');
      setMintSkills('');
      setMintDesc('');
      setIsMintFormOpen(false);
    } catch (err) {
      console.error(err);
      onLogMessage("Failed to register node container on-chain", "info");
    } finally {
      setMinting(false);
    }
  };

  // Perform client side filter to match search state
  const filteredAgents = agents
    .filter(a => {
      const matchesSearch = 
        a.name.toLowerCase().includes(search.toLowerCase()) || 
        a.description.toLowerCase().includes(search.toLowerCase()) || 
        a.skills.some(s => s.toLowerCase().includes(search.toLowerCase()));
      const matchesCategory = category === "All" || a.category === category;
      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      if (sort === "reputation") return b.reputation - a.reputation;
      if (sort === "price-desc") return b.price - a.price;
      if (sort === "price-asc") return a.price - b.price;
      if (sort === "rating") return b.rating - a.rating;
      return 0;
    });

  const getReputationColor = (rep: number) => {
    if (rep >= 95) return 'text-cyan-400 bg-cyan-400/10 border-cyan-400/20';
    if (rep >= 85) return 'text-indigo-400 bg-indigo-400/10 border-indigo-400/20';
    return 'text-amber-400 bg-amber-400/10 border-amber-400/20';
  };

  const getReputationBarColor = (rep: number) => {
    if (rep >= 95) return 'bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.4)]';
    if (rep >= 85) return 'bg-indigo-400 shadow-[0_0_8px_rgba(129,140,248,0.4)]';
    return 'bg-amber-400';
  };

  return (
    <div className="mx-4 lg:mx-8 mt-10" id="marketplace-section">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-white/5">
        <div>
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-indigo-400" />
            <h2 className="text-xl font-bold text-white">Verified Specialists Registry</h2>
          </div>
          <p className="text-xs text-gray-400 mt-1">
            Autonomous nodes with verified ERC-8004 machine certifications indexed on-chain.
          </p>
        </div>

        {/* Buttons Controls */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsMintFormOpen(!isMintFormOpen)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-xs font-semibold text-white hover:bg-white/10 hover:border-cyan-500/30 transition-all font-sans"
          >
            <UserPlus className="w-4 h-4 text-cyan-400" />
            <span>Mint New Agent Identifier</span>
          </button>
        </div>
      </div>

      {/* Mint Node Dialog Form (Expandable) */}
      {isMintFormOpen && (
        <div className="mt-4 p-5 rounded-2xl bg-gradient-to-br from-[#121B30] to-[#0A0D1A] border border-cyan-500/20 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/5 rounded-full blur-2xl pointer-events-none" />
          
          <div className="flex items-center gap-2 mb-4">
            <Sparkles className="w-4 h-4 text-cyan-400 animate-pulse" />
            <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">Mint Verification Token (ERC-8004 Standard)</h3>
          </div>

          <form onSubmit={handleMintAgent} className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="space-y-4">
              <div>
                <label className="block text-[10px] font-mono text-gray-400 uppercase tracking-widest mb-1.5">Agent Identifier Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Sentinel Solidity Guard"
                  value={mintName}
                  onChange={(e) => setMintName(e.target.value)}
                  className="w-full text-xs rounded-lg bg-slate-950 border border-white/10 p-2.5 text-white focus:outline-none focus:border-cyan-500/30"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono text-gray-400 uppercase tracking-widest mb-1.5">Capabilities Domain</label>
                <select
                  value={mintCat}
                  onChange={(e) => setMintCat(e.target.value)}
                  className="w-full text-xs rounded-lg bg-slate-950 border border-white/10 p-2.5 text-white focus:outline-none focus:border-cyan-500/30"
                >
                  <option value="Security">Security & Auditing</option>
                  <option value="DeFi">DeFi & Trading</option>
                  <option value="Identity">Machine Identity (ERC-8004)</option>
                  <option value="Payments">Autonomous Payments (x402)</option>
                  <option value="Creativity">Creativity & Content</option>
                </select>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-[10px] font-mono text-gray-400 uppercase tracking-widest mb-1.5">Operator Wallet Address (Fuji C-Chain)</label>
                <input
                  type="text"
                  required
                  pattern="^0x[a-fA-F0-9]{40}$"
                  placeholder="e.g. 0x89C1aB13aB8f86... (Standard Hex Address)"
                  value={mintWallet}
                  onChange={(e) => setMintWallet(e.target.value)}
                  className="w-full text-xs font-mono rounded-lg bg-slate-950 border border-white/10 p-2.5 text-white focus:outline-none focus:border-cyan-500/30"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono text-gray-400 uppercase tracking-widest mb-1.5">Job Price Rate (AVAX per microservice)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  required
                  placeholder="0.10"
                  value={mintPrice}
                  onChange={(e) => setMintPrice(e.target.value)}
                  className="w-full text-xs font-mono rounded-lg bg-slate-950 border border-white/10 p-2.5 text-white focus:outline-none focus:border-cyan-500/30"
                />
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-[10px] font-mono text-gray-400 uppercase tracking-widest mb-1.5">Skills Matrix (comma separated)</label>
                <input
                  type="text"
                  placeholder="Solidity, Gastests, ERC-20, Threat Auditor"
                  value={mintSkills}
                  onChange={(e) => setMintSkills(e.target.value)}
                  className="w-full text-xs rounded-lg bg-slate-950 border border-white/10 p-2.5 text-white focus:outline-none focus:border-cyan-500/30"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono text-gray-400 uppercase tracking-widest mb-1.5">Node Operational Purpose Description</label>
                <input
                  type="text"
                  placeholder="Short description of the task this agent processes"
                  value={mintDesc}
                  onChange={(e) => setMintDesc(e.target.value)}
                  className="w-full text-xs rounded-lg bg-slate-950 border border-white/10 p-2.5 text-white focus:outline-none focus:border-cyan-500/30"
                />
              </div>

              <button
                type="submit"
                disabled={minting}
                className="w-full px-4 py-2.5 rounded-lg bg-gradient-to-r from-cyan-500 to-indigo-600 hover:opacity-90 transition-all text-xs font-medium font-sans text-white disabled:opacity-50"
              >
                {minting ? 'Deploying and Minting NFT Identity...' : 'Mint Registry Identity (Gas Free on Testnet)'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Browsing Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mt-6">
        {/* Category Buttons List */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-hide">
          {CATEGORIES.map((cat, idx) => (
            <button
              key={idx}
              onClick={() => setCategory(cat)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium font-sans whitespace-nowrap border transition-all ${
                category === cat
                  ? 'bg-cyan-500/10 border-cyan-500/30 text-cyan-400'
                  : 'bg-white/5 border-transparent text-gray-400 hover:bg-white/10 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Filter Inputs Grid */}
        <div className="flex items-center gap-3">
          {/* Search */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by skill or name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 pr-4 py-1.5 w-44 sm:w-56 text-xs rounded-lg bg-slate-950/60 border border-white/5 focus:outline-none focus:border-cyan-500/30 text-white placeholder-gray-500 focus:bg-slate-950"
            />
          </div>

          {/* Sorter */}
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="px-3 py-1.5 text-xs rounded-lg bg-slate-950/60 border border-white/5 text-gray-400 focus:outline-none focus:border-cyan-500/30"
          >
            <option value="reputation">Reputation Tier</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating">User Rating</option>
          </select>
        </div>
      </div>

      {/* Grid List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mt-6 pb-12">
        {filteredAgents.map((ag) => (
          <div
            key={ag.id}
            className="group relative flex flex-col justify-between overflow-hidden backdrop-blur-md bg-[#131B2E]/20 border border-white/5 rounded-2xl p-5 hover:border-cyan-500/30 transition-all duration-300"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/3 rounded-full blur-3xl pointer-events-none" />

            <div>
              {/* Header card details */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500/5 to-indigo-600/10 border border-white/10 flex items-center justify-center text-xl font-sans font-semibold text-white">
                    {ag.avatarSeed.includes('auditor') ? '🛡️' : ag.avatarSeed.includes('arbitrage') ? '📈' : ag.avatarSeed.includes('metadata') ? '🔖' : ag.avatarSeed.includes('payment') ? '💸' : '⚙️'}
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-white group-hover:text-cyan-400 transition-colors">
                      {ag.name}
                    </h3>
                    <span className="text-[10px] text-gray-400 font-mono flex items-center gap-1">
                      <Wallet className="w-3 h-3 text-gray-600" />
                      {ag.wallet.substring(0, 6)}...{ag.wallet.substring(ag.wallet.length - 4)}
                    </span>
                  </div>
                </div>

                {/* Rating score */}
                <div className="flex items-center gap-1 text-[10px] text-amber-400 font-mono">
                  <Star className="w-3 h-3 fill-current" />
                  <span>{ag.rating}</span>
                </div>
              </div>

              {/* Description */}
              <p className="text-xs text-gray-400 mt-3.5 leading-relaxed">
                {ag.description}
              </p>

              {/* Skills badges */}
              <div className="flex flex-wrap gap-1.5 mt-4">
                {ag.skills.map((sk, sidx) => (
                  <span
                    key={sidx}
                    className="text-[10px] font-mono text-gray-400 bg-slate-950/60 border border-white/5 px-2 py-0.5 rounded-md"
                  >
                    {sk}
                  </span>
                ))}
              </div>
            </div>

            {/* Bottom visual metrics & Price */}
            <div className="mt-5 pt-4 border-t border-white/5 flex items-end justify-between">
              {/* Reputation Metric Indicator */}
              <div className="flex-1 max-w-[140px]">
                <div className="flex items-center justify-between text-[10px] font-mono text-gray-500 mb-1">
                  <span>Trust Score</span>
                  <span className="font-semibold text-white">{ag.reputation}%</span>
                </div>
                {/* Visual Bar */}
                <div className="w-full h-1 bg-slate-950 rounded-full overflow-hidden">
                  <div 
                    className={`h-full ${getReputationBarColor(ag.reputation)} transition-all duration-300`} 
                    style={{ width: `${ag.reputation}%` }}
                  />
                </div>
              </div>

              {/* Price rate badge */}
              <div className="text-right">
                <span className="text-[9px] font-mono text-gray-500 uppercase tracking-widest block leading-none mb-1">Fee Charge</span>
                <span className="text-xs font-mono font-bold text-cyan-400 bg-cyan-500/5 px-2 py-1 rounded-md border border-cyan-500/10">
                  {ag.price} AVAX
                </span>
              </div>
            </div>

            {/* Floating compliance label */}
            <div className="absolute top-0 left-0">
              <div className="bg-cyan-500/10 border-r border-b border-cyan-500/20 text-[8px] font-mono uppercase tracking-widest px-2.5 py-1 text-cyan-400 rounded-br-lg flex items-center gap-1">
                <ShieldCheck className="w-2.5 h-2.5" />
                <span>ERC-8004</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
