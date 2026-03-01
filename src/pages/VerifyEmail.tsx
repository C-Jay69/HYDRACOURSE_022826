import { Link, useLocation } from 'react-router-dom';
import { Mail, ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';

export default function VerifyEmail() {
  const location = useLocation();
  const email = location.state?.email || 'your email';

  return (
    <div className="min-h-screen bg-zinc-50 flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full bg-white rounded-3xl shadow-xl border border-zinc-200 p-8 md:p-12 text-center"
      >
        <div className="w-16 h-16 bg-indigo-100 rounded-2xl flex items-center justify-center mx-auto mb-6 text-indigo-600">
          <Mail className="w-8 h-8" />
        </div>
        
        <h1 className="text-3xl font-bold text-zinc-900 mb-4">Verify your email</h1>
        <p className="text-zinc-600 mb-8">
          We have sent you a verification email to <span className="font-bold text-zinc-900">{email}</span>. Please verify it and log in.
        </p>

        <Link
          to="/login"
          className="w-full py-4 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200 flex items-center justify-center gap-2"
        >
          Login
          <ArrowRight className="w-5 h-5" />
        </Link>
      </motion.div>
    </div>
  );
}
