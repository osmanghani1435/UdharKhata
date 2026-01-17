export interface User {
  id: number;
  username: string;
}

export interface Customer {
  id: number;
  name: string;
  phone: string;
  address: string;
  createdAt: string;
  currentBalance: number; // Positive = Udhar (Debit), Negative = Advance (Credit)
}

export type TransactionType = 'credit' | 'debit';

export interface Transaction {
  id: number;
  customerId: number;
  date: string;
  amount: number;
  type: TransactionType;
  description: string;
  balanceAfter: number;
}

export interface DashboardStats {
  totalCustomers: number;
  totalReceivable: number; // Total Udhar
  totalAdvance: number; // Total Advance received
  netBalance: number;
}