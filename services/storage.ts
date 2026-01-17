import { User, Customer, Transaction } from '../types';

const USERS_KEY = 'udhar_users';
const CUSTOMERS_KEY = 'udhar_customers';
const TRANSACTIONS_KEY = 'udhar_transactions';

// Initial Load
const loadData = <T,>(key: string): T[] => {
  const data = localStorage.getItem(key);
  return data ? JSON.parse(data) : [];
};

const saveData = (key: string, data: any[]) => {
  localStorage.setItem(key, JSON.stringify(data));
};

export const StorageService = {
  // Auth
  register: (username: string, passwordHash: string): User => {
    const users = loadData<User & { passwordHash: string }>(USERS_KEY);
    if (users.find(u => u.username === username)) {
      throw new Error('Username already exists');
    }
    const newUser = { id: Date.now(), username, passwordHash };
    users.push(newUser);
    saveData(USERS_KEY, users);
    return { id: newUser.id, username: newUser.username };
  },

  login: (username: string, passwordHash: string): User | null => {
    const users = loadData<User & { passwordHash: string }>(USERS_KEY);
    const user = users.find(u => u.username === username && u.passwordHash === passwordHash);
    if (!user) return null;
    return { id: user.id, username: user.username };
  },

  // Customers
  getCustomers: (): Customer[] => {
    return loadData<Customer>(CUSTOMERS_KEY);
  },

  getCustomer: (id: number): Customer | undefined => {
    const customers = loadData<Customer>(CUSTOMERS_KEY);
    return customers.find(c => c.id === id);
  },

  addCustomer: (data: Omit<Customer, 'id' | 'createdAt' | 'currentBalance'>): Customer => {
    const customers = loadData<Customer>(CUSTOMERS_KEY);
    const newCustomer: Customer = {
      id: Date.now(),
      ...data,
      createdAt: new Date().toISOString(),
      currentBalance: 0,
    };
    customers.push(newCustomer);
    saveData(CUSTOMERS_KEY, customers);
    return newCustomer;
  },

  updateCustomer: (id: number, data: Partial<Customer>) => {
    const customers = loadData<Customer>(CUSTOMERS_KEY);
    const index = customers.findIndex(c => c.id === id);
    if (index !== -1) {
      customers[index] = { ...customers[index], ...data };
      saveData(CUSTOMERS_KEY, customers);
    }
  },

  // Transactions
  getTransactions: (customerId: number): Transaction[] => {
    const transactions = loadData<Transaction>(TRANSACTIONS_KEY);
    return transactions
      .filter(t => t.customerId === customerId)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  },

  getAllTransactions: (): Transaction[] => {
      return loadData<Transaction>(TRANSACTIONS_KEY);
  },

  addTransaction: (customerId: number, data: Omit<Transaction, 'id' | 'balanceAfter' | 'customerId'>): Transaction => {
    const customers = loadData<Customer>(CUSTOMERS_KEY);
    const transactions = loadData<Transaction>(TRANSACTIONS_KEY);
    
    const customerIndex = customers.findIndex(c => c.id === customerId);
    if (customerIndex === -1) throw new Error('Customer not found');
    
    const customer = customers[customerIndex];
    let newBalance = customer.currentBalance;

    // Logic: 
    // Debit (Udhar) -> Customer owes more -> Balance increases
    // Credit (Jama) -> Customer pays -> Balance decreases
    if (data.type === 'debit') {
      newBalance += Number(data.amount);
    } else {
      newBalance -= Number(data.amount);
    }

    const newTransaction: Transaction = {
      id: Date.now(),
      customerId,
      ...data,
      amount: Number(data.amount),
      balanceAfter: newBalance,
    };

    transactions.push(newTransaction);
    saveData(TRANSACTIONS_KEY, transactions);

    // Update customer balance
    customers[customerIndex].currentBalance = newBalance;
    saveData(CUSTOMERS_KEY, customers);

    return newTransaction;
  }
};