import React, { useState, useEffect } from 'react';
import { Cpu, Wallet, RefreshCw, AlertTriangle, CheckCircle } from 'lucide-react';

interface HeaderProps {
  onResetDb: () => void;
  clientWallet: string;
  setClientWallet: (wallet: string) => void;
  isMetaMaskConnected: boolean;
  setIsMetaMaskConnected: (val: boolean) => void;
}

export default function Header({ 
  onResetDb, 
  clientWallet, 
  setClientWallet, 
  isMetaMaskConnected, 
  setIsMetaMaskConnected 
}: HeaderProps) {
  const [chainId, setChainId] = useState<string>('');
  const [isFuji, setIsFuji] = useState<boolean>(false);
  const [isMetaMaskAvailable, setIsMetaMaskAvailable] = useState<boolean>(false);

  useEffect(() => {
    if (typeof window !== 'undefined' && (window as any).ethereum) {
      setIsMetaMaskAvailable(true);
      const eth = (window as any).ethereum;

      // Check initial connection and chain ID
      const checkInitialConnection = async () => {
        try {
          const currentChain = await eth.request({ method: 'eth_chainId' });
          setChainId(currentChain);
          setIsFuji(currentChain === '0xa86a' || currentChain === '43113');

          const accounts = await eth.request({ method: 'eth_accounts' });
          if (accounts.length > 0) {
            setClientWallet(accounts[0]);
            setIsMetaMaskConnected(true);
          }
        } catch (err) {
          console.error("Error checking initial connection", err);
        }
      };

      checkInitialConnection();

      // Listen for chain changes
      const handleChainChanged = (chainHex: string) => {
        setChainId(chainHex);
        setIsFuji(chainHex === '0xa86a' || chainHex === '43113');
      };

      // Listen for account changes
      const handleAccountsChanged = (accounts: string[]) => {
        if (accounts.length > 0) {
          setClientWallet(accounts[0]);
          setIsMetaMaskConnected(true);
          eth.request({ method: 'eth_chainId' }).then((chainHex: string) => {
            setChainId(chainHex);
            setIsFuji(chainHex === '0xa86a' || chainHex === '43113');
          }).catch(console.error);
        } else {
          setClientWallet('');
          setIsMetaMaskConnected(false);
          setIsFuji(false);
        }
      };

      eth.on('chainChanged', handleChainChanged);
      eth.on('accountsChanged', handleAccountsChanged);

      return () => {
        if (eth.removeListener) {
          eth.removeListener('chainChanged', handleChainChanged);
          eth.removeListener('accountsChanged', handleAccountsChanged);
        }
      };
    }
  }, [setClientWallet, setIsMetaMaskConnected]);

  const connectWallet = async () => {
    if (typeof window !== 'undefined' && (window as any).ethereum) {
      const eth = (window as any).ethereum;
      try {
        const accounts = await eth.request({ method: 'eth_requestAccounts' });
        if (accounts.length > 0) {
          setClientWallet(accounts[0]);
          setIsMetaMaskConnected(true);
          
          const currentChain = await eth.request({ method: 'eth_chainId' });
          setChainId(currentChain);
          setIsFuji(currentChain === '0xa86a' || currentChain === '43113');
        }
      } catch (e) {
        console.error("MetaMask connection failed", e);
      }
    } else {
      enterSandboxMode();
    }
  };

  const disconnectWallet = () => {
    setClientWallet('');
    setIsMetaMaskConnected(false);
    setIsFuji(false);
  };

  const enterSandboxMode = () => {
    const simulatedAddress = `0xfCB${Math.floor(Math.random() * 900000 + 100000)}Bce479Cd3${Math.floor(Math.random() * 90000 + 10000)}`;
    setClientWallet(simulatedAddress);
    setIsMetaMaskConnected(true);
    setIsFuji(true);
  };

  const switchNetworkToFuji = async () => {
    if (typeof window !== 'undefined' && (window as any).ethereum) {
      const eth = (window as any).ethereum;
      try {
        await eth.request({
          method: 'wallet_switchEthereumChain',
          params: [{ chainId: '0xa86a' }] // Fuji Chain ID 43113 in hex is 0xa86a
        });
        setIsFuji(true);
      } catch (switchError: any) {
        // If query error, try adding Fuji network
        if (switchError.code === 4902) {
          try {
            await eth.request({
              method: 'wallet_addEthereumChain',
              params: [
                {
                  chainId: '0xa86a',
                  chainName: 'Avalanche Fuji Testnet',
                  nativeCurrency: { name: 'AVAX', symbol: 'AVAX', decimals: 18 },
                  rpcUrls: ['https://api.avax-test.network/ext/bc/C/rpc'],
                  blockExplorerUrls: ['https://testnet.snowtrace.io/']
                }
              ]
            });
            setIsFuji(true);
          } catch (addError) {
            console.error("Could not add Fuji testnet network", addError);
          }
        }
      }
    }
  };

  const truncateAddress = (addr: string) => {
    if (!addr) return '';
    return `${addr.substring(0, 6)}...${addr.substring(addr.length - 4)}`;
  };

  return (
    <header className="sticky top-0 z-50 w-full backdrop-blur-md bg-[#0B0F19]/80 border-b border-white/5 px-4 lg:px-8 py-3 flex items-center justify-between" id="app-header">
      {/* Brand Logo */}
      <div className="flex items-center gap-3">
        <div className="bg-gradient-to-tr from-cyan-500 to-indigo-600 p-2.5 rounded-xl border border-white/10 shadow-lg shadow-cyan-500/20">
          <Cpu className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-xl font-bold tracking-tight bg-gradient-to-r from-white via-cyan-400 to-indigo-400 bg-clip-text text-transparent">
            AgentHire AI
          </h1>
          <p className="text-[10px] font-mono text-gray-500 uppercase tracking-widest leading-none">
            x402 & ERC-8004 Market
          </p>
        </div>
      </div>

      {/* Control Nodes */}
      <div className="flex items-center gap-3">
        {/* Network Status Badge */}
        {isMetaMaskConnected && (
          isFuji ? (
            <div className="hidden sm:flex items-center gap-1.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs py-1.5 px-3 rounded-lg">
              <CheckCircle className="w-3.5 h-3.5" />
              <span>Avalanche Fuji Active</span>
            </div>
          ) : (
            <div className="hidden sm:flex items-center gap-2">
              <button 
                onClick={switchNetworkToFuji}
                className="flex items-center gap-1.5 bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs py-1.5 px-3 rounded-lg hover:bg-amber-500/25 transition-all"
              >
                <AlertTriangle className="w-3.5 h-3.5 animate-pulse" />
                <span>Wrong Chain: Switch to Fuji</span>
              </button>
              
              <button 
                onClick={enterSandboxMode}
                className="flex items-center gap-1 bg-white/5 border border-white/10 text-gray-400 text-xs py-1.5 px-3 rounded-lg hover:bg-white/10 hover:text-white transition-all"
              >
                <span>Bypass (Sandbox)</span>
              </button>
            </div>
          )
        )}

        {/* Database Quick Seed Resetter */}
        <button
          onClick={onResetDb}
          title="Reset database to initial clean Hackathon seeds"
          className="flex items-center justify-center p-2 rounded-lg bg-white/5 border border-white/10 hover:border-cyan-500/30 hover:bg-white/10 text-gray-400 hover:text-cyan-400 transition-all"
        >
          <RefreshCw className="w-4 h-4" />
        </button>

        {/* Wallet Buttons */}
        <div className="flex items-center gap-2">
          {!isMetaMaskConnected && isMetaMaskAvailable && (
            <button
              onClick={enterSandboxMode}
              className="px-3 py-2 rounded-xl text-xs font-medium font-sans bg-white/5 border border-white/10 text-gray-300 hover:bg-white/10 hover:border-cyan-500/20 transition-all duration-300"
            >
              Sandbox Mode
            </button>
          )}

          <button
            onClick={isMetaMaskConnected ? disconnectWallet : connectWallet}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-medium font-sans border transition-all duration-300 ${
              isMetaMaskConnected 
                ? 'bg-[#121B30] border-cyan-500/30 text-cyan-400 hover:border-cyan-500/60 shadow-lg shadow-cyan-500/5'
                : 'bg-gradient-to-r from-cyan-500 to-indigo-600 border-transparent text-white hover:opacity-90 shadow-lg shadow-cyan-500/20'
            }`}
          >
            <Wallet className="w-4 h-4" />
            <span>
              {isMetaMaskConnected 
                ? `${truncateAddress(clientWallet)} (Disconnect)`
                : isMetaMaskAvailable 
                  ? 'Connect Wallet'
                  : 'Enter Sandbox Mode'
              }
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}

