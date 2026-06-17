import React from 'react';
import { Terminal, Trash2, Shield } from 'lucide-react';
import { ActivityLog } from '../types';

interface SystemTerminalProps {
  logs: ActivityLog[];
  onClearLogs: () => void;
}

export default function SystemTerminal({ logs, onClearLogs }: SystemTerminalProps) {
  
  const getLogColorStyle = (type: string) => {
    switch (type) {
      case 'payment':
        return {
          header: '[SETTLEMENT]',
          color: 'text-emerald-400 bg-emerald-500/5',
          prefix: 'text-emerald-500'
        };
      case 'reputation':
        return {
          header: '[TRUST_INDX]',
          color: 'text-purple-400 bg-purple-500/5',
          prefix: 'text-purple-500'
        };
      case 'blockchain':
        return {
          header: '[BLOCKCHAIN]',
          color: 'text-cyan-400 bg-cyan-500/5',
          prefix: 'text-cyan-500'
        };
      default:
        return {
          header: '[ORCHESTRAT]',
          color: 'text-slate-300 bg-white/1',
          prefix: 'text-slate-500'
        };
    }
  };

  return (
    <div className="mx-4 lg:mx-8 mt-10" id="terminal-diagnostics">
      {/* Terminal Title Bar */}
      <div className="flex items-center justify-between px-5 py-3.5 bg-slate-950 border-t border-x border-white/10 rounded-t-2xl shadow-lg">
        <div className="flex items-center gap-3">
          {/* 3 dots */}
          <div className="flex gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500/60 block" />
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500/60 block" />
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/60 block" />
          </div>
          
          <div className="flex items-center gap-2 font-mono text-xs text-gray-400">
            <Terminal className="w-3.5 h-3.5 text-cyan-400" />
            <span>telemetry-subshell@avalanche-fuji:~ (Chain 43113)</span>
          </div>
        </div>

        {/* Action button */}
        <button
          onClick={onClearLogs}
          title="Clear terminal records"
          className="p-1 px-2 text-[10px] uppercase font-mono font-bold tracking-widest text-gray-500 hover:text-rose-400 transition-colors flex items-center gap-1.5"
        >
          <Trash2 className="w-3 h-3" />
          <span>flush</span>
        </button>
      </div>

      {/* Terminal Content Screen */}
      <div className="bg-slate-950 border border-white/10 rounded-b-2xl p-5 h-80 overflow-y-auto font-mono text-xs leading-relaxed space-y-3 shadow-inner custom-scrollbar">
        {logs.length === 0 ? (
          <div className="text-gray-600 italic py-10 text-center">
            &gt;&gt; Terminal history blank. Node indexer listening...
          </div>
        ) : (
          logs.map((log) => {
            const style = getLogColorStyle(log.type);
            return (
              <div 
                key={log.id} 
                className={`p-3 rounded-lg border border-white/5 font-mono ${style.color} flex flex-col md:flex-row md:items-start justify-between gap-2.5`}
              >
                <div className="flex items-start gap-2.5">
                  <span className={`font-bold tracking-wider shrink-0 ${style.prefix}`}>
                    {style.header}
                  </span>
                  <div>
                    <span className="text-white font-medium">{log.message}</span>
                    {log.hash && (
                      <div className="mt-1.5 flex items-center gap-1 text-[10px] text-gray-500">
                        <Shield className="w-3 h-3 text-cyan-400" />
                        <span>Fuji Proof Hash:</span>
                        <span className="text-cyan-500 hover:underline cursor-pointer select-all">
                          {log.hash}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
                
                {/* Time badge */}
                <span className="text-[10px] text-gray-600 font-mono shrink-0 py-0.5 md:self-start">
                  [{new Date(log.timestamp).toLocaleTimeString()}]
                </span>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
