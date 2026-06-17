export interface Agent {
  id: string;
  name: string;
  description: string;
  skills: string[];
  wallet: string;
  reputation: number; // 0 to 100
  price: number; // in AVAX
  reviewsCount: number;
  rating: number; // 1 to 5 stars
  isRegisteredOnChain: boolean;
  erc8004TokenId: string;
  avatarSeed: string;
  category: string;
}

export interface Review {
  id: string;
  reviewerName: string;
  reviewerWallet: string;
  rating: number;
  comment: string;
  timestamp: string;
}

export interface Transaction {
  id: string;
  payerName: string;
  payerWallet: string;
  payeeName: string;
  payeeWallet: string;
  amount: number; // in AVAX
  taskId: string;
  x402TxHash: string;
  status: 'Escrowed' | 'Released' | 'Refunded';
  type: 'Hiring' | 'EscrowRelease' | 'ReputationIncentive';
  timestamp: string;
}

export interface TaskJob {
  id: string;
  taskDescription: string;
  selectedAgentId: string;
  inputPrompt: string;
  outputResult?: string;
  status: 'Pending' | 'Analyzing' | 'Processing' | 'Paying' | 'Completed' | 'Failed';
  cost: number; // in AVAX
  timestamp: string;
  reputationGain?: number;
  paymentTxHash?: string;
  escrowTxHash?: string;
}

export interface ActivityLog {
  id: string;
  message: string;
  agentId?: string;
  type: 'info' | 'payment' | 'reputation' | 'blockchain';
  timestamp: string;
  hash?: string;
}
