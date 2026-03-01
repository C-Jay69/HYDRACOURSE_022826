import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Catalog from './pages/Catalog';
import CourseDetail from './pages/CourseDetail';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import Checkout from './pages/Checkout';
import LessonPlayer from './pages/LessonPlayer';
import Pricing from './pages/Pricing';
import VerifyEmail from './pages/VerifyEmail';

import AdminLayout from './components/AdminLayout';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminCourses from './pages/admin/AdminCourses';
import AdminUsers from './pages/admin/AdminUsers';
import AdminOrders from './pages/admin/AdminOrders';
import AdminBlog from './pages/admin/AdminBlog';

function PrivateRoute({ children, role }: { children: React.ReactNode, role?: string }) {
  const { user, firebaseUser, isLoading, logout } = useAuth();
  
  if (isLoading) return null;
  
  if (!user) {
    if (firebaseUser && !firebaseUser.emailVerified) {
      // Force logout and redirect to verify-email
      logout();
      return <Navigate to="/verify-email" state={{ email: firebaseUser.email }} />;
    }
    return <Navigate to="/login" />;
  }
  
  if (role && user.role !== role) return <Navigate to="/" />;
  return <>{children}</>;
}

function AdminRoutes() {
  return (
    <AdminLayout>
      <Routes>
        <Route path="/" element={<AdminDashboard />} />
        <Route path="/courses" element={<AdminCourses />} />
        <Route path="/users" element={<AdminUsers />} />
        <Route path="/payments" element={<AdminOrders />} />
        <Route path="/blog" element={<AdminBlog />} />
        <Route path="/settings" element={<div className="p-8 bg-white rounded-3xl border border-zinc-200">Site Settings coming soon...</div>} />
      </Routes>
    </AdminLayout>
  );
}

import Blog from './pages/Blog';
import BlogPost from './pages/BlogPost';

function AppContent() {
  return (
    <div className="min-h-screen flex flex-col font-sans text-zinc-900">
      <Routes>
        {/* Admin Routes */}
        <Route path="/admin/*" element={
          <PrivateRoute role="admin">
            <AdminRoutes />
          </PrivateRoute>
        } />

        {/* Public/Student Routes */}
        <Route path="*" element={
          <>
            <Navbar />
            <main className="flex-1">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/courses" element={<Catalog />} />
                <Route path="/courses/:id" element={<CourseDetail />} />
                <Route path="/pricing" element={<Pricing />} />
                <Route path="/blog" element={<Blog />} />
                <Route path="/blog/:id" element={<BlogPost />} />
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />
                <Route path="/verify-email" element={<VerifyEmail />} />
                
                <Route path="/dashboard" element={
                  <PrivateRoute>
                    <Dashboard />
                  </PrivateRoute>
                } />
                
                <Route path="/checkout/:id" element={
                  <PrivateRoute>
                    <Checkout />
                  </PrivateRoute>
                } />

                <Route path="/lessons/:id" element={
                  <PrivateRoute>
                    <LessonPlayer />
                  </PrivateRoute>
                } />
              </Routes>
            </main>
            <Footer />
          </>
        } />
      </Routes>
    </div>
  );
}

function Footer() {
  return (
    <footer className="bg-white border-t border-zinc-200 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          <div className="col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold">L</span>
              </div>
              <span className="text-xl font-bold tracking-tight text-zinc-900">Lumina Academy</span>
            </div>
            <p className="text-zinc-500 text-sm max-w-xs">
              The world's leading platform for learning professional skills. 
              Join our community and start your journey today.
            </p>
          </div>
          <div>
            <h4 className="font-bold text-zinc-900 mb-4">Platform</h4>
            <ul className="space-y-2 text-sm text-zinc-500">
              <li><Link to="/courses" className="hover:text-indigo-600">Catalog</Link></li>
              <li><Link to="/pricing" className="hover:text-indigo-600">Pricing</Link></li>
              <li><Link to="/blog" className="hover:text-indigo-600">Blog</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold text-zinc-900 mb-4">Support</h4>
            <ul className="space-y-2 text-sm text-zinc-500">
              <li><Link to="/help" className="hover:text-indigo-600">Help Center</Link></li>
              <li><Link to="/terms" className="hover:text-indigo-600">Terms</Link></li>
              <li><Link to="/privacy" className="hover:text-indigo-600">Privacy</Link></li>
            </ul>
          </div>
        </div>
        <div className="mt-12 pt-8 border-t border-zinc-100 text-center text-zinc-400 text-xs">
          © {new Date().getFullYear()} Lumina Academy. All rights reserved.
        </div>
      </div>
    </footer>
  );
}

import { Link } from 'react-router-dom';

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <AppContent />
      </Router>
    </AuthProvider>
  );
}
