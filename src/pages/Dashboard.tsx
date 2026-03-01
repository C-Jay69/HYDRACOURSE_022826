import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { 
  Book, 
  Clock, 
  ChevronRight, 
  Layout, 
  History, 
  Settings, 
  Award, 
  Activity as ActivityIcon,
  CheckCircle2,
  Play
} from 'lucide-react';
import { formatPrice } from '../lib/utils';
import { 
  subscribeToEnrollments, 
  subscribeToProgress, 
  subscribeToActivity, 
  subscribeToCertificates,
  subscribeToUserOrders,
  Enrollment,
  Progress,
  Activity,
  Certificate,
  Order
} from '../services/firestoreService';

export default function Dashboard() {
  const { user, firebaseUser } = useAuth();
  const [activeTab, setActiveTab] = useState<'courses' | 'activity' | 'certificates' | 'orders'>('courses');
  const [enrolledCourses, setEnrolledCourses] = useState<Enrollment[]>([]);
  const [courseProgress, setCourseProgress] = useState<Progress[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [activityFilter, setActivityFilter] = useState('all');
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!firebaseUser) return;

    const unsubEnrollments = subscribeToEnrollments(firebaseUser.uid, setEnrolledCourses);
    const unsubProgress = subscribeToProgress(firebaseUser.uid, setCourseProgress);
    const unsubActivity = subscribeToActivity(firebaseUser.uid, setActivities);
    const unsubCerts = subscribeToCertificates(firebaseUser.uid, setCertificates);
    const unsubOrders = subscribeToUserOrders(firebaseUser.uid, (data) => {
      setOrders(data);
      setIsLoading(false);
    });

    return () => {
      unsubEnrollments();
      unsubProgress();
      unsubActivity();
      unsubCerts();
      unsubOrders();
    };
  }, [firebaseUser]);

  const getProgressForCourse = (courseId: string) => {
    return courseProgress.find(p => p.courseId === courseId);
  };

  if (isLoading) return <div className="min-h-screen bg-zinc-50 flex items-center justify-center">Loading...</div>;

  return (
    <div className="min-h-screen bg-zinc-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row gap-8">
          {/* Sidebar */}
          <aside className="w-full md:w-64 space-y-2">
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-zinc-200 mb-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600 font-bold text-xl">
                  {user?.name?.[0]}
                </div>
                <div>
                  <h2 className="font-bold text-zinc-900 line-clamp-1">{user?.name}</h2>
                  <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold">Student</p>
                </div>
              </div>
            </div>
            
            <nav className="space-y-1">
              {[
                { id: 'courses', label: 'My Courses', icon: Layout },
                { id: 'activity', label: 'Learning Activity', icon: ActivityIcon },
                { id: 'certificates', label: 'Certificates', icon: Award },
                { id: 'orders', label: 'Order History', icon: History },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={cn(
                    "w-full flex items-center gap-3 px-4 py-3 text-sm font-bold rounded-xl transition-all",
                    activeTab === tab.id 
                      ? "text-indigo-600 bg-indigo-50" 
                      : "text-zinc-600 hover:bg-zinc-100"
                  )}
                >
                  <tab.icon className="w-4 h-4" />
                  {tab.label}
                </button>
              ))}
              <button className="w-full flex items-center gap-3 px-4 py-3 text-sm font-medium text-zinc-600 hover:bg-zinc-100 rounded-xl transition-all">
                <Settings className="w-4 h-4" />
                Settings
              </button>
            </nav>
          </aside>

          {/* Main Content */}
          <main className="flex-1">
            {activeTab === 'courses' && (
              <section className="space-y-6">
                <h2 className="text-2xl font-bold text-zinc-900">My Courses</h2>
                {enrolledCourses.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {enrolledCourses.map((enrollment) => {
                      const progress = getProgressForCourse(enrollment.courseId);
                      return (
                        <div key={enrollment.id} className="bg-white rounded-3xl border border-zinc-200 overflow-hidden hover:shadow-xl transition-all flex flex-col group">
                          <div className="aspect-video relative overflow-hidden">
                            <img 
                              src={enrollment.thumbnail} 
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                              referrerPolicy="no-referrer" 
                            />
                            <div className="absolute top-4 right-4">
                              <span className={cn(
                                "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider shadow-sm",
                                enrollment.status === 'completed' ? "bg-emerald-100 text-emerald-700" : "bg-indigo-100 text-indigo-700"
                              )}>
                                {enrollment.status}
                              </span>
                            </div>
                            <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-zinc-200/50">
                              <div 
                                className="h-full bg-indigo-600 transition-all duration-1000" 
                                style={{ width: `${progress?.progressPercent || 0}%` }} 
                              />
                            </div>
                          </div>
                          <div className="p-6 flex-1 flex flex-col">
                            <h3 className="font-bold text-zinc-900 mb-4 group-hover:text-indigo-600 transition-colors">{enrollment.courseTitle}</h3>
                            <div className="flex items-center justify-between mt-auto">
                              <div className="flex flex-col">
                                <span className="text-xs font-bold text-zinc-900">{progress?.progressPercent || 0}% Complete</span>
                                <span className="text-[10px] text-zinc-400 font-medium">
                                  {progress?.completedLessons || 0} / {progress?.totalLessons || 0} Lessons
                                </span>
                              </div>
                              <Link 
                                to={`/lessons/${progress?.lastAccessedLesson || enrollment.courseId}`}
                                className="px-5 py-2.5 bg-zinc-900 text-white text-xs font-bold rounded-xl hover:bg-indigo-600 transition-all flex items-center gap-2"
                              >
                                {progress?.progressPercent === 100 ? 'Review' : 'Continue'}
                                <Play className="w-3 h-3 fill-current" />
                              </Link>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="bg-white rounded-3xl p-12 text-center border border-dashed border-zinc-300">
                    <Book className="w-12 h-12 text-zinc-300 mx-auto mb-4" />
                    <p className="text-zinc-500 mb-6">You haven't enrolled in any courses yet.</p>
                    <Link to="/courses" className="inline-flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 transition-all">
                      Browse Catalog
                      <ChevronRight className="w-4 h-4" />
                    </Link>
                  </div>
                )}
              </section>
            )}

            {activeTab === 'activity' && (
              <section className="space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-bold text-zinc-900">Learning Activity</h2>
                  <select 
                    className="bg-white border border-zinc-200 rounded-xl px-4 py-2 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    value={activityFilter}
                    onChange={(e) => setActivityFilter(e.target.value)}
                  >
                    <option value="all">All Courses</option>
                    {enrolledCourses.map(c => (
                      <option key={c.courseId} value={c.courseId}>{c.courseTitle}</option>
                    ))}
                  </select>
                </div>
                <div className="bg-white rounded-3xl border border-zinc-200 overflow-hidden shadow-sm">
                  <div className="divide-y divide-zinc-100">
                    {activities
                      .filter(a => activityFilter === 'all' || a.courseId === activityFilter)
                      .map((activity) => (
                      <div key={activity.id} className="p-6 flex items-center gap-4 hover:bg-zinc-50 transition-colors">
                        <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600">
                          <ActivityIcon className="w-5 h-5" />
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-bold text-zinc-900">
                            Viewed lesson in <span className="text-indigo-600">{activity.courseTitle}</span>
                          </p>
                          <p className="text-xs text-zinc-500">
                            {activity.createdAt?.toDate().toLocaleString()}
                          </p>
                        </div>
                        <div className="text-right">
                          <span className="px-2 py-1 bg-zinc-100 text-zinc-600 text-[10px] font-bold uppercase rounded">
                            {activity.type}
                          </span>
                        </div>
                      </div>
                    ))}
                    {activities.length === 0 && (
                      <div className="p-12 text-center text-zinc-500">No recent activity.</div>
                    )}
                  </div>
                </div>
              </section>
            )}

            {activeTab === 'certificates' && (
              <section className="space-y-6">
                <h2 className="text-2xl font-bold text-zinc-900">My Certificates</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {certificates.map((cert) => (
                    <div key={cert.id} className="bg-white rounded-3xl p-6 border border-zinc-200 shadow-sm flex items-center gap-6 group hover:border-indigo-200 transition-all">
                      <div className="w-16 h-16 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600 group-hover:scale-110 transition-transform">
                        <Award className="w-8 h-8" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-bold text-zinc-900 mb-1">{cert.courseTitle || 'Course Certificate'}</h3>
                        <p className="text-xs text-zinc-500 mb-4">Issued on {cert.issuedAt?.toDate().toLocaleDateString()}</p>
                        <button className="text-xs font-bold text-indigo-600 hover:underline flex items-center gap-1">
                          Download PDF
                          <ChevronRight className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  ))}
                  {certificates.length === 0 && (
                    <div className="col-span-full bg-white rounded-3xl p-12 text-center border border-dashed border-zinc-300">
                      <Award className="w-12 h-12 text-zinc-300 mx-auto mb-4" />
                      <p className="text-zinc-500">Complete a course to earn your first certificate!</p>
                    </div>
                  )}
                </div>
              </section>
            )}

            {activeTab === 'orders' && (
              <section className="space-y-6">
                <h2 className="text-2xl font-bold text-zinc-900">Order History</h2>
                <div className="bg-white rounded-3xl border border-zinc-200 overflow-hidden shadow-sm">
                  <table className="w-full text-left">
                    <thead className="bg-zinc-50 border-b border-zinc-200">
                      <tr>
                        <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-wider">Course</th>
                        <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-wider">Date</th>
                        <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-wider">Amount</th>
                        <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-wider">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100">
                      {orders.map((order) => (
                        <tr key={order.id} className="hover:bg-zinc-50 transition-colors">
                          <td className="px-6 py-4 text-sm font-bold text-zinc-900">{order.courseTitle}</td>
                          <td className="px-6 py-4 text-sm text-zinc-500">{order.createdAt?.toDate().toLocaleDateString()}</td>
                          <td className="px-6 py-4 text-sm font-bold text-zinc-900">{formatPrice(order.amount)}</td>
                          <td className="px-6 py-4">
                            <span className="px-2 py-1 bg-emerald-100 text-emerald-700 text-[10px] font-bold uppercase rounded">
                              {order.paymentStatus}
                            </span>
                          </td>
                        </tr>
                      ))}
                      {orders.length === 0 && (
                        <tr>
                          <td colSpan={4} className="px-6 py-12 text-center text-zinc-500 text-sm">No orders found.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}
