// Wallet Models
export interface Wallet {
  balance: number;
  totalDeposit: number;
  userLevel: number;
  paymentAccount: {
    accountNumber: string;
    accountName: string;
  };
  bankAccount: {
    name: string;
    number: string;
    bin: string;
    bank: string;
  };
  recentTransactions: Transaction[];
}

export interface Transaction {
  id: number;
  type: 'Deposit' | 'Withdraw' | 'Order' | 'Refund';
  amount: number;
  balanceBefore?: number;
  balanceAfter?: number;
  status: 'Pending' | 'Completed' | 'Failed';
  paymentMethod?: string;
  referenceCode?: string;
  bank?: string;
  notes?: string;
  confirmedBy?: string;
  confirmedAt?: string;
  createdAt: string;
  completedAt?: string;
}

export interface TopupRequest {
  amount: number;
  paymentMethod?: string;
  bank?: string;
  note?: string;
}

export interface TopupResponse {
  message: string;
  transaction: {
    id: number;
    amount: number;
    status: string;
    referenceCode: string;
    createdAt: string;
  };
  instructions: {
    bank: string;
    accountName: string;
    accountNumber: string;
    bin: string;
    amount: number;
    referenceCode: string;
    transferContent: string;
    note: string;
  };
  userAccount: {
    accountNumber: string;
    accountName: string;
    note: string;
  };
}

export interface QRCodeResponse {
  qrCode: string;
  qrImageUrl: string;
  accountName: string;
  accountNumber: string;
  bank: string;
  bin: string;
  amount: number;
  referenceCode: string;
  transferContent: string;
  userAccountNumber: string;
  userAccountName: string;
  note: string;
}

export interface PaymentAccountResponse {
  userAccountNumber: string;
  userAccountName: string;
  bankAccount: {
    name: string;
    number: string;
    bin: string;
    bank: string;
  };
  note: string;
}

export interface TransactionsResponse {
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  data: Transaction[];
}

export interface ConfirmTransactionRequest {
  status: 'success' | 'failed';
}

export interface ConfirmTransactionResponse {
  message: string;
  transaction: {
    id: number;
    amount: number;
    status: string;
    referenceCode: string;
    userBalance: number;
    confirmedBy: string;
    confirmedAt: string;
  };
}

