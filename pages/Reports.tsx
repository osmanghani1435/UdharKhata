import React from 'react';
import { StorageService } from '../services/storage';
import { formatCurrency } from '../lib/utils';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

export default function Reports() {
  const transactions = StorageService.getAllTransactions();
  const customers = StorageService.getCustomers();

  // Calculate totals
  const totalDebit = transactions.filter(t => t.type === 'debit').reduce((acc, t) => acc + t.amount, 0);
  const totalCredit = transactions.filter(t => t.type === 'credit').reduce((acc, t) => acc + t.amount, 0);
  
  const currentTotalReceivable = customers.reduce((acc, c) => acc + (c.currentBalance > 0 ? c.currentBalance : 0), 0);
  const currentTotalPayable = customers.reduce((acc, c) => acc + (c.currentBalance < 0 ? Math.abs(c.currentBalance) : 0), 0);
  const netBalance = currentTotalReceivable - currentTotalPayable;

  const data = [
    { name: 'Total Given (Udhar)', amount: totalDebit, color: '#DC2626' },
    { name: 'Total Collected (Jama)', amount: totalCredit, color: '#16A34A' },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Financial Reports</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-6">
            <p className="text-sm font-medium text-gray-500">Total Udhar Given (Lifetime)</p>
            <h3 className="text-2xl font-bold text-red-600 mt-1">{formatCurrency(totalDebit)}</h3>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <p className="text-sm font-medium text-gray-500">Total Payment Collected (Lifetime)</p>
            <h3 className="text-2xl font-bold text-green-600 mt-1">{formatCurrency(totalCredit)}</h3>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <p className="text-sm font-medium text-gray-500">Current Net Market Balance</p>
            <h3 className="text-2xl font-bold text-blue-600 mt-1">{formatCurrency(netBalance)}</h3>
            <p className="text-xs text-gray-400 mt-1">
              (Receivable: {formatCurrency(currentTotalReceivable)} - Payable: {formatCurrency(currentTotalPayable)})
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="h-[400px]">
          <CardHeader>
            <CardTitle>Cash Flow Overview</CardTitle>
          </CardHeader>
          <CardContent className="h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis />
                <Tooltip 
                  formatter={(value: number) => formatCurrency(value)}
                  cursor={{ fill: 'transparent' }}
                />
                <Bar dataKey="amount" radius={[4, 4, 0, 0]}>
                  {data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Top Defaulters (High Udhar)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {customers
                .filter(c => c.currentBalance > 0)
                .sort((a, b) => b.currentBalance - a.currentBalance)
                .slice(0, 5)
                .map((customer, index) => (
                  <div key={customer.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <span className="text-sm font-bold text-gray-400 w-4">{index + 1}</span>
                      <div>
                        <p className="font-semibold text-gray-900">{customer.name}</p>
                        <p className="text-xs text-gray-500">{customer.phone}</p>
                      </div>
                    </div>
                    <span className="font-bold text-red-600">{formatCurrency(customer.currentBalance)}</span>
                  </div>
                ))}
                {customers.filter(c => c.currentBalance > 0).length === 0 && (
                  <p className="text-center text-gray-500 py-4">No pending udhar!</p>
                )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}