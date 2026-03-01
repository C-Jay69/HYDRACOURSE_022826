import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Mail, Calendar, Shield, Users as UsersIcon } from 'lucide-react';
import { subscribeToAllUsers, UserProfile } from '../../services/firestoreService';

export default function AdminUsers() {
  const { firebaseUser } = useAuth();
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!firebaseUser) return;

    const unsubscribe = subscribeToAllUsers((allUsers) => {
      setUsers(allUsers);
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, [firebaseUser]);

  if (isLoading) return (
    <div className="min-h-[400px] flex items-center justify-center">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
    </div>
  );

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-zinc-900">Student Directory</h1>
          <p className="text-zinc-500">View and manage your platform students.</p>
        </div>
        <div className="bg-white px-4 py-2 rounded-xl border border-zinc-200 flex items-center gap-2">
          <UsersIcon className="w-4 h-4 text-zinc-400" />
          <span className="text-sm font-bold text-zinc-900">{users.length} Students</span>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-zinc-200 shadow-sm overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-zinc-50 border-b border-zinc-200">
            <tr>
              <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-wider">Student</th>
              <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-wider">Email</th>
              <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-wider">Joined</th>
              <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-wider text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100">
            {users.map((user) => (
              <tr key={user.id} className="hover:bg-zinc-50 transition-colors group">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-zinc-100 rounded-full flex items-center justify-center text-xs font-bold text-zinc-600">
                      {user.displayName?.[0] || 'U'}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-zinc-900 group-hover:text-indigo-600 transition-colors">{user.displayName || 'Anonymous User'}</p>
                      <p className="text-[10px] text-zinc-400 font-mono">ID: {user.id?.substring(0, 8)}</p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2 text-sm text-zinc-600">
                    <Mail className="w-3 h-3" />
                    {user.email}
                  </div>
                </td>
                <td className="px-6 py-4 text-sm text-zinc-500">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-3 h-3" />
                    {user.registeredAt?.toDate().toLocaleDateString() || 'N/A'}
                  </div>
                </td>
                <td className="px-6 py-4 text-right">
                  <button className="text-xs font-bold text-indigo-600 hover:underline">View Progress</button>
                </td>
              </tr>
            ))}
            {users.length === 0 && (
              <tr>
                <td colSpan={4} className="px-6 py-12 text-center text-zinc-500 text-sm">No students found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}
