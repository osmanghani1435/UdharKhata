import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Phone, MapPin, Plus, ArrowDownLeft, ArrowUpRight, Download } from 'lucide-react';
import { Customer, Transaction } from '../types';
import { StorageService } from '../services/storage';
import { cn, formatCurrency, formatDate } from '../lib/utils';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';

export default function CustomerDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isTxnModalOpen, setIsTxnModalOpen] = useState(false);
  
  // Transaction Form State
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState<'credit' | 'debit'>('debit');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  const refreshData = () => {
    if (!id) return;
    const c = StorageService.getCustomer(Number(id));
    if (c) {
      setCustomer(c);
      setTransactions(StorageService.getTransactions(Number(id)));
    } else {
      navigate('/');
    }
  };

  useEffect(() => {
    refreshData();
  }, [id, navigate]);

  const handleTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customer || !amount) return;

    StorageService.addTransaction(customer.id, {
      amount: Number(amount),
      description,
      type,
      date: new Date(date).toISOString(),
    });

    setIsTxnModalOpen(false);
    setAmount('');
    setDescription('');
    refreshData();
  };

  if (!customer) return null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-4 mb-6">
        <Button variant="ghost" size="sm" onClick={() => navigate('/')}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-gray-900">{customer.name}</h1>
          <div className="flex items-center text-sm text-gray-500 space-x-4 mt-1">
            {customer.phone && (
              <span className="flex items-center"><Phone className="h-3 w-3 mr-1" />{customer.phone}</span>
            )}
            {customer.address && (
              <span className="flex items-center"><MapPin className="h-3 w-3 mr-1" />{customer.address}</span>
            )}
          </div>
        </div>
      </div>

      {/* Balance Card */}
      <Card className={cn(
        "border-l-4",
        customer.currentBalance > 0 ? "border-l-red-500" : customer.currentBalance < 0 ? "border-l-green-500" : "border-l-gray-300"
      )}>
        <CardContent className="p-6 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div>
            <p className="text-sm font-medium text-gray-500 uppercase tracking-wide">Current Balance</p>
            <div className="flex items-baseline space-x-2 mt-1">
              <h2 className={cn(
                "text-4xl font-extrabold",
                customer.currentBalance > 0 ? "text-red-600" : customer.currentBalance < 0 ? "text-green-600" : "text-gray-900"
              )}>
                {formatCurrency(Math.abs(customer.currentBalance))}
              </h2>
              <span className="text-sm font-medium text-gray-500">
                {customer.currentBalance > 0 ? "(You will get)" : customer.currentBalance < 0 ? "(You will pay)" : "(Settled)"}
              </span>
            </div>
          </div>
          <div className="flex space-x-3 w-full sm:w-auto">
            <Button 
              className="flex-1 sm:flex-none bg-red-600 hover:bg-red-700" 
              onClick={() => { setType('debit'); setIsTxnModalOpen(true); }}
            >
              <ArrowUpRight className="h-4 w-4 mr-2" />
              Gave (Udhar)
            </Button>
            <Button 
              className="flex-1 sm:flex-none bg-green-600 hover:bg-green-700" 
              onClick={() => { setType('credit'); setIsTxnModalOpen(true); }}
            >
              <ArrowDownLeft className="h-4 w-4 mr-2" />
              Got (Jama)
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Transactions List */}
      <Card>
        <CardHeader className="bg-gray-50 border-b border-gray-100 flex flex-row justify-between items-center">
          <CardTitle>Transaction History</CardTitle>
          <div className="text-xs text-gray-500 font-normal">
            {transactions.length} entries
          </div>
        </CardHeader>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Description</th>
                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Udhar (Debit)</th>
                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Jama (Credit)</th>
                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Balance</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {transactions.map((txn) => (
                <tr key={txn.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {formatDate(txn.date)}
                    <div className="text-xs text-gray-400">{new Date(txn.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">
                    {txn.description || '-'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-right font-medium text-red-600 bg-red-50/30">
                    {txn.type === 'debit' ? `₹${txn.amount}` : '-'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-right font-medium text-green-600 bg-green-50/30">
                    {txn.type === 'credit' ? `₹${txn.amount}` : '-'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-right font-bold text-gray-700">
                    {formatCurrency(txn.balanceAfter)}
                  </td>
                </tr>
              ))}
              {transactions.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-gray-500 text-sm">
                    No transactions yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Add Transaction Modal */}
      {isTxnModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className={cn(
              "px-6 py-4 border-b flex justify-between items-center text-white",
              type === 'debit' ? 'bg-red-600' : 'bg-green-600'
            )}>
              <h3 className="font-bold text-lg">
                {type === 'debit' ? 'Add Udhar (Gave Goods)' : 'Add Jama (Received Payment)'}
              </h3>
              <button onClick={() => setIsTxnModalOpen(false)} className="text-white/80 hover:text-white">
                <Plus className="h-5 w-5 rotate-45" />
              </button>
            </div>
            <form onSubmit={handleTransaction} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <Input 
                  label="Date" 
                  type="date" 
                  required 
                  value={date}
                  onChange={e => setDate(e.target.value)}
                />
                <Input 
                  label="Amount (₹)" 
                  type="number" 
                  min="1"
                  step="0.01"
                  required 
                  autoFocus
                  value={amount}
                  onChange={e => setAmount(e.target.value)}
                  className="text-lg font-bold"
                />
              </div>
              
              <Input 
                label="Description (Items details)" 
                value={description}
                onChange={e => setDescription(e.target.value)}
                placeholder={type === 'debit' ? "e.g., Rice 5kg, Oil 1L" : "e.g., Cash payment, UPI"}
              />
              
              <div className="flex justify-end space-x-3 pt-4">
                <Button type="button" variant="ghost" onClick={() => setIsTxnModalOpen(false)}>Cancel</Button>
                <Button 
                  type="submit" 
                  className={cn(type === 'debit' ? 'bg-red-600 hover:bg-red-700' : 'bg-green-600 hover:bg-green-700')}
                >
                  Save Transaction
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}