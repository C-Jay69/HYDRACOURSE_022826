import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { 
  Users, 
  BookOpen, 
  TrendingUp, 
  DollarSign,
  ArrowUpRight,
  Clock,
  ChevronRight
} from 'lucide-react';
import { formatPrice } from '../../lib/utils';
import { subscribeToAdminStats, Order } from '../../services/firestoreService';
import { Link } from 'react-router-dom';

export default function AdminDashboard() {
  const { firebaseUser } = useAuth();
  const [stats, setStats] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!firebaseUser) return;

    const unsubscribe = subscribeToAdminStats((newStats) => {
      setStats(newStats);
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, [firebaseUser]);

  if (isLoading) return (
    <div className="min-h-[400px] flex items-center justify-center">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
    </div>
  );

  const cards = [
    { label: 'Total Revenue', value: formatPrice(stats?.totalRevenue || 0), icon: DollarSign, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { label: 'Total Students', value: stats?.totalStudents || 0, icon: Users, color: 'text-indigo-600', bg: 'bg-indigo-50' },
    { label: 'Active Courses', value: stats?.activeCourses || 0, icon: BookOpen, color: 'text-violet-600', bg: 'bg-violet-50' },
    { label: 'New Orders Today', value: stats?.newOrdersToday || 0, icon: TrendingUp, color: 'text-amber-600', bg: 'bg-amber-50' },
  ];

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-zinc-900">Dashboard Overview</h1>
          <p className="text-zinc-500">Welcome back, here's what's happening today.</p>
        </div>
        <div className="flex items-center gap-2 text-xs font-bold text-zinc-400 uppercase tracking-widest bg-white px-4 py-2 rounded-xl border border-zinc-200">
          <Clock className="w-3 h-3" />
          Real-time updates
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {cards.map((card, i) => (
          <div key={i} className="bg-white p-6 rounded-3xl border border-zinc-200 shadow-sm hover:shadow-md transition-all">
            <div className="flex items-center justify-between mb-4">
              <div className={cn("p-3 rounded-2xl", card.bg)}>
                <card.icon className={cn("w-6 h-6", card.color)} />
              </div>
              <span className="flex items-center text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">
                <ArrowUpRight className="w-3 h-3 mr-1" />
                Live
              </span>
            </div>
            <p className="text-sm font-medium text-zinc-500 mb-1">{card.label}</p>
            <h3 className="text-2xl font-bold text-zinc-900">{card.value}</h3>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-8 rounded-3xl border border-zinc-200 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-zinc-900">Recent Sales</h3>
            <Link to="/admin/payments" className="text-xs font-bold text-indigo-600 hover:underline flex items-center gap-1">
              View All
              <ChevronRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="space-y-6">
            {stats?.recentSales?.length > 0 ? (
              stats.recentSales.map((order: Order) => (
                <div key={order.id} className="flex items-center justify-between group">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-zinc-100 rounded-full flex items-center justify-center text-xs font-bold text-zinc-600">
                      {order.userId.substring(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-zinc-900 group-hover:text-indigo-600 transition-colors">Student #{order.userId.substring(0, 5)}</p>
                      <p className="text-xs text-zinc-500">{order.courseTitle}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-zinc-900">{formatPrice(order.amount)}</p>
                    <p className="text-[10px] text-zinc-400">{order.createdAt?.toDate().toLocaleDateString()}</p>
                  </div>
                </div>
              ))
            ) : (
              <div className="py-12 text-center text-zinc-500 text-sm">No recent sales found.</div>
            )}
          </div>
        </div>

        <div className="bg-white p-8 rounded-3xl border border-zinc-200 shadow-sm">
          <h3 className="text-lg font-bold text-zinc-900 mb-6">Quick Actions</h3>
          <div className="grid grid-cols-2 gap-4">
            <Link to="/admin/courses" className="p-6 bg-zinc-50 rounded-2xl border border-zinc-100 hover:bg-zinc-100 transition-all group">
              <BookOpen className="w-6 h-6 text-indigo-600 mb-3 group-hover:scale-110 transition-transform" />
              <p className="text-sm font-bold text-zinc-900">Manage Courses</p>
              <p className="text-xs text-zinc-500 mt-1">Add or edit content</p>
            </Link>
            <Link to="/admin/users" className="p-6 bg-zinc-50 rounded-2xl border border-zinc-100 hover:bg-zinc-100 transition-all group">
              <Users className="w-6 h-6 text-violet-600 mb-3 group-hover:scale-110 transition-transform" />
              <p className="text-sm font-bold text-zinc-900">Student Directory</p>
              <p className="text-xs text-zinc-500 mt-1">View user progress</p>
            </Link>
            <Link to="/admin/blog" className="p-6 bg-zinc-50 rounded-2xl border border-zinc-100 hover:bg-zinc-100 transition-all group">
              <TrendingUp className="w-6 h-6 text-emerald-600 mb-3 group-hover:scale-110 transition-transform" />
              <p className="text-sm font-bold text-zinc-900">Blog CMS</p>
              <p className="text-xs text-zinc-500 mt-1">Publish news & updates</p>
            </Link>
            <Link to="/admin/payments" className="p-6 bg-zinc-50 rounded-2xl border border-zinc-100 hover:bg-zinc-100 transition-all group">
              <DollarSign className="w-6 h-6 text-amber-600 mb-3 group-hover:scale-110 transition-transform" />
              <p className="text-sm font-bold text-zinc-900">Sales History</p>
              <p className="text-xs text-zinc-500 mt-1">Review all transactions</p>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}
