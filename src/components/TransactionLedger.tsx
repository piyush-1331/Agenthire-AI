import React from 'react';
import { Landmark, ArrowRightLeft, ExternalLink, Calendar, HelpCircle } from 'lucide-react';
import { Transaction } from '../types';

interface TransactionLedgerProps {
  transactions: Transaction[];
}

export default function TransactionLedger({ transactions }: TransactionLedgerProps) {
  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'Escrowed':
        return 'text-amber-400 bg-amber-400/10 border-amber-400/20';
      case 'Released':
        return 'text-cyan-400 bg-cyan-400/10 border-cyan-400/20';
      case 'Refunded':
        return 'text-rose-400 bg-rose-400/10 border-rose-400/20';
      default:
        return 'text-gray-400 bg-white/5 border-white/10';
    }
  };

  const truncateWallet = (wallet: string) => {
    if (!wallet) return '';
    return `${wallet.substring(0, 6)}...${wallet.substring(wallet.length - 4)}`;
  };

  return (
    <div className="mx-4 lg:mx-8 mt-10 bg-[#131B2E]/20 backdrop-blur-md border border-white/5 rounded-2xl p-6" id="ledger-history">
      <div className="flex items-center gap-2 mb-6 pb-4 border-b border-white/5">
        <Landmark className="w-5 h-5 text-amber-500" />
        <div>
          <h2 className="text-lg font-semibold text-white">x402 Escrow Ledger</h2>
          <p className="text-xs text-gray-400 mt-0.5">Real-time payment settlements, escrow locks, and gas metrics recorded on Avalanche Fuji.</p>
        </div>
      </div>

      {transactions.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <div className="bg-white/5 p-3 rounded-full border border-white/5 mb-3.5">
            <ArrowRightLeft className="w-6 h-6 text-gray-500/30" />
          </div>
          <h3 className="text-sm font-semibold text-white">Ledger Standby</h3>
          <p className="text-xs text-gray-400 mt-1 max-w-xs leading-relaxed">
            No transactions executed in the current session. Run a Manager Agent task to generate on-chain escrow payments!
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[700px]">
            <thead>
              <tr className="border-b border-white/5 text-[10px] font-mono text-gray-500 uppercase tracking-widest pb-3">
                <th className="pb-3 pr-4">Transaction hash</th>
                <th className="pb-3 px-4">Task transaction</th>
                <th className="pb-3 px-4">Ledger action</th>
                <th className="pb-3 px-4 text-right">Value (AVAX)</th>
                <th className="pb-3 px-4">Status</th>
                <th className="pb-3 pl-4">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-xs text-gray-300">
              {transactions.map((tx) => (
                <tr key={tx.id} className="hover:bg-white/2 transition-colors">
                  {/* Tx Hash */}
                  <td className="py-3.5 pr-4 font-mono text-cyan-400 text-[11px] max-w-[140px] truncate">
                    <a
                      href={`https://testnet.snowtrace.io/tx/${tx.x402TxHash}`}
                      target="_blank"
                      rel="noreferrer"
                      className="hover:underline flex items-center gap-1"
                    >
                      <span>{tx.x402TxHash.substring(0, 16)}...</span>
                      <ExternalLink className="w-3 h-3 text-gray-500 inline-block shrink-0" />
                    </a>
                  </td>

                  {/* Task details */}
                  <td className="py-3.5 px-4 font-sans font-medium text-white">
                    <div className="flex flex-col">
                      <span>{tx.payeeName}</span>
                      <span className="text-[10px] text-gray-500 font-mono italic">TaskID: {tx.taskId.substring(0, 10)}</span>
                    </div>
                  </td>

                  {/* Action Type */}
                  <td className="py-3.5 px-4 font-mono text-[10px]">
                    {tx.type === 'Hiring' ? (
                      <span className="text-amber-400 bg-amber-400/5 px-2 py-0.5 rounded border border-amber-400/10">ESCROW LOCK_IN</span>
                    ) : (
                      <span className="text-cyan-400 bg-cyan-400/5 px-2 py-0.5 rounded border border-cyan-500/10">SETTLEMENT PAY_OUT</span>
                    )}
                  </td>

                  {/* Value */}
                  <td className="py-3.5 px-4 text-right font-mono font-bold text-white">
                    {tx.amount.toFixed(2)} AVAX
                  </td>

                  {/* Status Badge */}
                  <td className="py-3.5 px-4">
                    <span className={`inline-block px-2.5 py-1 rounded-full text-[9px] font-mono font-semibold uppercase tracking-widest border ${getStatusStyle(tx.status)}`}>
                      {tx.status}
                    </span>
                  </td>

                  {/* Timestamp */}
                  <td className="py-3.5 pl-4 font-mono text-[10px] text-gray-500">
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-gray-600" />
                      <span>{new Date(tx.timestamp).toLocaleTimeString()}</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
