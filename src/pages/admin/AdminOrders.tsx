import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { formatPrice } from '../../lib/utils';
import { CreditCard, Download, Search } from 'lucide-react';
import { subscribeToAllOrders, Order } from '../../services/firestoreService';

export default function AdminOrders() {
  const { firebaseUser } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (!firebaseUser) return;

    const unsubscribe = subscribeToAllOrders((allOrders) => {
      setOrders(allOrders);
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, [firebaseUser]);

  const filteredOrders = orders.filter(o => 
    o.courseTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
    o.userId.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (isLoading) return (
    <div className="min-h-[400px] flex items-center justify-center">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
    </div>
  );

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-zinc-900">Sales & Payments</h1>
          <p className="text-zinc-500">Monitor your platform revenue and transactions.</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
            <input 
              type="text"
              placeholder="Search orders..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 bg-white border border-zinc-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 w-64"
            />
          </div>
          <button className="flex items-center gap-2 px-6 py-3 bg-white border border-zinc-200 text-zinc-900 font-bold rounded-2xl hover:bg-zinc-50 transition-all">
            <Download className="w-5 h-5" />
            Export CSV
          </button>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-zinc-200 shadow-sm overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-zinc-50 border-b border-zinc-200">
            <tr>
              <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-wider">Transaction</th>
              <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-wider">Student ID</th>
              <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-wider">Course</th>
              <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-wider">Status</th>
              <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-wider text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100">
            {filteredOrders.map((order) => (
              <tr key={order.id} className="hover:bg-zinc-50 transition-colors">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-zinc-100 rounded-lg">
                      <CreditCard className="w-4 h-4 text-zinc-600" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-zinc-900 font-mono">#{order.id?.substring(0, 8)}</p>
                      <p className="text-[10px] text-zinc-500">{order.createdAt?.toDate().toLocaleString()}</p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <p className="text-sm font-bold text-zinc-900">Student #{order.userId.substring(0, 5)}</p>
                  <p className="text-[10px] text-zinc-400 font-mono">{order.userId}</p>
                </td>
                <td className="px-6 py-4 text-sm text-zinc-600">
                  {order.courseTitle}
                </td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 text-[10px] font-bold uppercase rounded ${
                    order.paymentStatus === 'paid' ? 'bg-emerald-100 text-emerald-700' : 
                    order.paymentStatus === 'pending' ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'
                  }`}>
                    {order.paymentStatus}
                  </span>
                </td>
                <td className="px-6 py-4 text-right text-sm font-bold text-zinc-900">
                  {formatPrice(order.amount)}
                </td>
              </tr>
            ))}
            {filteredOrders.length === 0 && (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-center text-zinc-500 text-sm">No orders found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
