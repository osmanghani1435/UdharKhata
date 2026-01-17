import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, User, Phone, ChevronRight } from 'lucide-react';
import { Customer } from '../types';
import { StorageService } from '../services/storage';
import { cn, formatCurrency } from '../lib/utils';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';

export default function Dashboard() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [search, setSearch] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newCustomer, setNewCustomer] = useState({ name: '', phone: '', address: '' });

  useEffect(() => {
    setCustomers(StorageService.getCustomers());
  }, []);

  const handleAddCustomer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCustomer.name) return;
    
    const added = StorageService.addCustomer(newCustomer);
    setCustomers([...customers, added]);
    setIsAddModalOpen(false);
    setNewCustomer({ name: '', phone: '', address: '' });
  };

  const filteredCustomers = customers.filter(c => 
    c.name.toLowerCase().includes(search.toLowerCase()) || 
    c.phone.includes(search)
  );

  const totalReceivable = customers.reduce((acc, curr) => acc + (curr.currentBalance > 0 ? curr.currentBalance : 0), 0);
  const totalPayable = customers.reduce((acc, curr) => acc + (curr.currentBalance < 0 ? Math.abs(curr.currentBalance) : 0), 0);

  return (
    <div className="space-y-6">
      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="bg-gradient-to-br from-red-50 to-white border-red-100">
          <CardContent className="p-6">
             <p className="text-sm font-medium text-red-600">You will get (Udhar)</p>
             <h3 className="text-3xl font-bold text-red-700 mt-2">{formatCurrency(totalReceivable)}</h3>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-green-50 to-white border-green-100">
          <CardContent className="p-6">
             <p className="text-sm font-medium text-green-600">You will pay (Advance)</p>
             <h3 className="text-3xl font-bold text-green-700 mt-2">{formatCurrency(totalPayable)}</h3>
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="relative w-full sm:w-96">
          <Input 
            placeholder="Search customers by name or phone..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
          <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
        </div>
        <Button onClick={() => setIsAddModalOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Add Customer
        </Button>
      </div>

      <Card>
        <CardHeader className="bg-gray-50/50">
          <CardTitle>All Customers ({filteredCustomers.length})</CardTitle>
        </CardHeader>
        <div className="divide-y divide-gray-100">
          {filteredCustomers.length === 0 ? (
            <div className="p-12 text-center text-gray-500">
              No customers found. Add your first customer!
            </div>
          ) : (
            filteredCustomers.map((customer) => (
              <Link 
                key={customer.id} 
                to={`/customer/${customer.id}`}
                className="flex items-center justify-between p-4 hover:bg-gray-50 transition-colors group"
              >
                <div className="flex items-center space-x-4">
                  <div className="h-10 w-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold shrink-0">
                    {customer.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900 group-hover:text-indigo-600 transition-colors">{customer.name}</h4>
                    <div className="flex items-center text-sm text-gray-500">
                      <Phone className="h-3 w-3 mr-1" />
                      {customer.phone || 'No phone'}
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-4">
                  <div className="text-right">
                    <p className={cn(
                      "font-bold",
                      customer.currentBalance > 0 ? "text-red-600" : 
                      customer.currentBalance < 0 ? "text-green-600" : "text-gray-500"
                    )}>
                      {formatCurrency(Math.abs(customer.currentBalance))}
                    </p>
                    <p className="text-xs text-gray-400">
                      {customer.currentBalance > 0 ? "Due" : 
                       customer.currentBalance < 0 ? "Advance" : "Settled"}
                    </p>
                  </div>
                  <ChevronRight className="h-5 w-5 text-gray-300 group-hover:text-indigo-400" />
                </div>
              </Link>
            ))
          )}
        </div>
      </Card>

      {/* Add Customer Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
              <h3 className="font-semibold text-lg text-gray-900">Add New Customer</h3>
              <button onClick={() => setIsAddModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <Plus className="h-5 w-5 rotate-45" />
              </button>
            </div>
            <form onSubmit={handleAddCustomer} className="p-6 space-y-4">
              <Input 
                label="Full Name" 
                required 
                value={newCustomer.name}
                onChange={e => setNewCustomer({...newCustomer, name: e.target.value})}
              />
              <Input 
                label="Phone Number" 
                type="tel"
                value={newCustomer.phone}
                onChange={e => setNewCustomer({...newCustomer, phone: e.target.value})}
              />
              <Input 
                label="Address" 
                value={newCustomer.address}
                onChange={e => setNewCustomer({...newCustomer, address: e.target.value})}
              />
              <div className="flex justify-end space-x-3 pt-2">
                <Button type="button" variant="ghost" onClick={() => setIsAddModalOpen(false)}>Cancel</Button>
                <Button type="submit">Save Customer</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}