export type TransactionType = 'Deposit' | 'Order' | 'Withdraw' | 'Refund';
export type TransactionStatus = 'Pending' | 'Completed' | 'Failed' | 'Cancelled';

export interface Transaction {
  id: number;
  type: TransactionType;
  amount: number;
  balanceBefore: number;
  balanceAfter: number;
  status: TransactionStatus;
  paymentMethod?: string;
  transactionCode?: string;
  notes?: string;
  createdAt: string;
  completedAt?: string;
}

export interface DepositRequest {
  amount: number;
  paymentMethod: string;
  transactionCode: string;
  notes?: string;
}

export interface DepositResponse {
  id: number;
  amount: number;
  status: TransactionStatus;
  message: string;
}

export interface TransactionsResponse {
  transactions: Transaction[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface BalanceResponse {
  balance: number;
  userLevel: number;
  totalDeposit: number;
}

