import { useParams, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { ChevronLeft, PlayCircle, CheckCircle, Lock, Loader2, CreditCard, ShieldCheck } from 'lucide-react';
import { formatPrice } from '../lib/utils';
import { enrollInCourse, getCourseById, createOrder, Course } from '../services/firestoreService';

export default function Checkout() {
  const { id } = useParams();
  const { user, firebaseUser } = useAuth();
  const navigate = useNavigate();
  const [course, setCourse] = useState<Course | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    if (!id) return;
    getCourseById(id).then(data => setCourse(data));
  }, [id]);

  const handlePayment = async () => {
    if (!firebaseUser || !course || !id) return;
    setIsProcessing(true);
    // Simulate payment delay
    await new Promise(r => setTimeout(r, 2000));

    try {
      // 1. Record the order in Firestore for Admin Dashboard
      await createOrder({
        userId: firebaseUser.uid,
        courseId: id,
        courseTitle: course.title,
        amount: course.price,
        currency: 'USD',
        paymentStatus: 'paid',
        paymentMethod: 'card'
      });

      // 2. Enroll the user in the course
      await enrollInCourse(firebaseUser.uid, {
        courseId: id,
        courseTitle: course.title,
        enrollmentDate: new Date(),
        status: 'active',
        thumbnail: course.thumbnail
      });

      navigate('/dashboard');
    } catch (error) {
      console.error('Checkout error:', error);
      setIsProcessing(false);
    }
  };

  if (!course) return <div className="min-h-screen bg-zinc-50 flex items-center justify-center">Loading...</div>;

  return (
    <div className="min-h-screen bg-zinc-50 py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <button 
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-zinc-500 hover:text-zinc-900 transition-colors mb-8 font-medium"
        >
          <ChevronLeft className="w-4 h-4" />
          Back to Course
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          {/* Order Summary */}
          <div className="space-y-8">
            <h1 className="text-3xl font-bold text-zinc-900">Checkout</h1>
            
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-zinc-200">
              <h2 className="text-lg font-bold text-zinc-900 mb-6">Order Summary</h2>
              <div className="flex gap-4 mb-6 pb-6 border-b border-zinc-100">
                <img src={course.thumbnail} className="w-24 h-16 object-cover rounded-lg" referrerPolicy="no-referrer" />
                <div>
                  <h3 className="font-bold text-zinc-900 text-sm line-clamp-1">{course.title}</h3>
                  <p className="text-zinc-500 text-xs mt-1">Lifetime Access</p>
                </div>
              </div>
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-zinc-500">Course Price</span>
                  <span className="text-zinc-900 font-medium">{formatPrice(course.price)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-zinc-500">Discount</span>
                  <span className="text-emerald-600 font-medium">-$0.00</span>
                </div>
                <div className="pt-3 border-t border-zinc-100 flex justify-between items-center">
                  <span className="font-bold text-zinc-900">Total</span>
                  <span className="text-2xl font-extrabold text-zinc-900">{formatPrice(course.price)}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 text-zinc-500 text-xs px-2">
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              Secure checkout powered by Lumina Pay. Your data is encrypted.
            </div>
          </div>

          {/* Payment Method */}
          <div className="bg-white rounded-3xl p-8 shadow-xl border border-zinc-200">
            <h2 className="text-xl font-bold text-zinc-900 mb-8">Payment Details</h2>
            
            <div className="space-y-6">
              <div>
                <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">Card Number</label>
                <div className="relative">
                  <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400" />
                  <input 
                    type="text" 
                    placeholder="4242 4242 4242 4242"
                    className="w-full pl-10 pr-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">Expiry</label>
                  <input 
                    type="text" 
                    placeholder="MM/YY"
                    className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">CVC</label>
                  <input 
                    type="text" 
                    placeholder="123"
                    className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <button
                onClick={handlePayment}
                disabled={isProcessing}
                className="w-full py-4 bg-indigo-600 text-white font-bold rounded-2xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200 flex items-center justify-center gap-2 disabled:opacity-50 mt-4"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    Pay {formatPrice(course.price)}
                  </>
                )}
              </button>

              <p className="text-center text-[10px] text-zinc-400 leading-relaxed">
                By clicking "Pay", you agree to our Terms of Service and Privacy Policy. 
                This is a simulated transaction for demonstration purposes.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
