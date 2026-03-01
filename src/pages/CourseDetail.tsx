import { useParams, Link, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { formatPrice } from '../lib/utils';
import { Play, Lock, CheckCircle2, ChevronRight, BookOpen, Clock, Globe, Award, Loader2 } from 'lucide-react';
import { motion } from 'motion/react';
import Modal from '../components/Modal';
import { enrollInCourse, getCourseById, getCourseCurriculum, Course, Module, subscribeToEnrollments } from '../services/firestoreService';

export default function CourseDetail() {
  const { id } = useParams();
  const { user, firebaseUser } = useAuth();
  const navigate = useNavigate();
  const [course, setCourse] = useState<Course | null>(null);
  const [curriculum, setCurriculum] = useState<Module[]>([]);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isEnrollModalOpen, setIsEnrollModalOpen] = useState(false);
  const [isEnrolling, setIsEnrolling] = useState(false);

  useEffect(() => {
    if (!id) return;
    
    const loadData = async () => {
      const data = await getCourseById(id);
      if (data) {
        setCourse(data);
        const modules = await getCourseCurriculum(id);
        setCurriculum(modules);
      }
      setIsLoading(false);
    };

    loadData();

    if (firebaseUser) {
      const unsubscribe = subscribeToEnrollments(firebaseUser.uid, (enrollments) => {
        setIsEnrolled(enrollments.some(e => e.courseId === id));
      });
      return () => unsubscribe();
    }
  }, [id, firebaseUser]);

  const handleEnrollClick = () => {
    if (!firebaseUser) {
      navigate('/login');
      return;
    }

    if (course && course.price > 0) {
      navigate(`/checkout/${id}`);
      return;
    }

    setIsEnrollModalOpen(true);
  };

  const confirmEnrollment = async () => {
    if (!firebaseUser || !course || !id) return;
    
    setIsEnrolling(true);
    try {
      await enrollInCourse(firebaseUser.uid, {
        courseId: id,
        courseTitle: course.title,
        enrollmentDate: new Date(),
        status: 'active',
        thumbnail: course.thumbnail
      });

      setIsEnrolled(true);
      setIsEnrollModalOpen(false);
      navigate('/dashboard');
    } catch (error) {
      console.error('Enrollment failed:', error);
    } finally {
      setIsEnrolling(false);
    }
  };

  if (isLoading) return <div className="min-h-screen bg-zinc-50 flex items-center justify-center">Loading...</div>;
  if (!course) return <div className="min-h-screen bg-zinc-50 flex items-center justify-center">Course not found</div>;

  return (
    <div className="min-h-screen bg-zinc-50 pb-20">
      {/* Enrollment Modal */}
      <Modal
        isOpen={isEnrollModalOpen}
        onClose={() => setIsEnrollModalOpen(false)}
        title="Confirm Enrollment"
        footer={
          <>
            <button
              onClick={() => setIsEnrollModalOpen(false)}
              className="px-6 py-2 text-sm font-bold text-zinc-600 hover:bg-zinc-100 rounded-xl transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={confirmEnrollment}
              disabled={isEnrolling}
              className="px-6 py-2 text-sm font-bold bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-all flex items-center gap-2 disabled:opacity-50"
            >
              {isEnrolling ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Confirm & Start Learning'}
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <p className="text-zinc-600">
            You are about to enroll in <span className="font-bold text-zinc-900">{course.title}</span>. 
            This will add the course to your dashboard and allow you to track your progress.
          </p>
          <div className="bg-indigo-50 p-4 rounded-2xl border border-indigo-100">
            <div className="flex items-center gap-3 text-indigo-700 font-bold text-sm">
              <CheckCircle2 className="w-5 h-5" />
              Free Enrollment
            </div>
          </div>
        </div>
      </Modal>
      {/* Header */}
      <div className="bg-zinc-900 text-white py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="flex items-center gap-2 text-indigo-400 text-sm font-bold uppercase tracking-wider mb-6">
                <BookOpen className="w-4 h-4" />
                Course
              </div>
              <h1 className="text-4xl md:text-5xl font-bold mb-6 leading-tight">
                {course.title}
              </h1>
              <p className="text-zinc-400 text-lg mb-8 max-w-xl">
                {course.description}
              </p>
              <div className="flex flex-wrap gap-6 text-sm text-zinc-300">
                <span className="flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  12 Hours
                </span>
                <span className="flex items-center gap-2">
                  <Globe className="w-4 h-4" />
                  English
                </span>
                <span className="flex items-center gap-2">
                  <Award className="w-4 h-4" />
                  Certificate
                </span>
              </div>
            </div>
            
            <div className="relative">
              <div className="aspect-video rounded-3xl overflow-hidden shadow-2xl border-4 border-white/10">
                <img 
                  src={course.thumbnail} 
                  alt={course.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                  <button className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-2xl hover:scale-110 transition-transform">
                    <Play className="w-6 h-6 text-indigo-600 fill-current ml-1" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            <div className="bg-white rounded-3xl p-8 shadow-sm border border-zinc-200">
              <h2 className="text-2xl font-bold text-zinc-900 mb-6">Curriculum</h2>
              <div className="space-y-4">
                {curriculum.map((mod: any, i: number) => (
                  <div key={mod.id} className="border border-zinc-100 rounded-2xl overflow-hidden">
                    <div className="bg-zinc-50 px-6 py-4 flex items-center justify-between">
                      <h3 className="font-bold text-zinc-900">
                        Module {i + 1}: {mod.title}
                      </h3>
                      <span className="text-xs text-zinc-500 font-medium">
                        {mod.lessons?.length || 0} Lessons
                      </span>
                    </div>
                    <div className="divide-y divide-zinc-100">
                      {mod.lessons?.map((lesson: any) => (
                        <div key={lesson.id} className="px-6 py-4 flex items-center justify-between group">
                          <div className="flex items-center gap-3">
                            {lesson.isPreview || isEnrolled ? (
                              <Play className="w-4 h-4 text-indigo-600" />
                            ) : (
                              <Lock className="w-4 h-4 text-zinc-400" />
                            )}
                            <span className={cn(
                              "text-sm font-medium",
                              lesson.isPreview || isEnrolled ? "text-zinc-900" : "text-zinc-400"
                            )}>
                              {lesson.title}
                            </span>
                          </div>
                          {lesson.isPreview && !isEnrolled && (
                            <Link 
                              to={`/lessons/${lesson.id}`}
                              className="text-xs font-bold text-indigo-600 hover:underline"
                            >
                              Preview
                            </Link>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-3xl p-8 shadow-sm border border-zinc-200">
              <h2 className="text-2xl font-bold text-zinc-900 mb-6">What you'll learn</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  'Build real-world applications',
                  'Master modern industry tools',
                  'Best practices and patterns',
                  'Performance optimization',
                  'Deployment and scaling',
                  'Career guidance and tips'
                ].map((item, i) => (
                  <div key={i} className="flex gap-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-500 flex-shrink-0" />
                    <span className="text-zinc-600 text-sm">{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <div className="bg-white rounded-3xl p-8 shadow-xl border border-zinc-200 sticky top-24">
              <div className="text-center mb-8">
                <div className="text-4xl font-extrabold text-zinc-900 mb-2">
                  {formatPrice(course.price)}
                </div>
                <p className="text-zinc-500 text-sm">Full lifetime access</p>
              </div>
              
              <button
                onClick={handleEnrollClick}
                disabled={isEnrolled}
                className={cn(
                  "w-full py-4 rounded-2xl font-bold text-lg transition-all flex items-center justify-center gap-2",
                  isEnrolled 
                    ? "bg-emerald-50 text-emerald-600 cursor-default" 
                    : "bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg shadow-indigo-200"
                )}
              >
                {isEnrolled ? (
                  <>
                    <CheckCircle2 className="w-5 h-5" />
                    Enrolled
                  </>
                ) : (
                  course.price > 0 ? 'Buy Now' : 'Enroll for Free'
                )}
              </button>

              {isEnrolled && (
                <Link
                  to="/dashboard"
                  className="w-full mt-4 py-4 rounded-2xl font-bold text-lg border border-zinc-200 text-zinc-900 hover:bg-zinc-50 transition-all flex items-center justify-center gap-2"
                >
                  Go to Dashboard
                  <ChevronRight className="w-5 h-5" />
                </Link>
              )}

              <div className="mt-8 space-y-4">
                <p className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Includes</p>
                <ul className="space-y-3">
                  {[
                    '12.5 hours on-demand video',
                    '15 downloadable resources',
                    'Access on mobile and TV',
                    'Certificate of completion'
                  ].map((item, i) => (
                    <li key={i} className="flex items-center gap-3 text-sm text-zinc-600">
                      <CheckCircle2 className="w-4 h-4 text-zinc-400" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}
