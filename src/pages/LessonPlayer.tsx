import { useParams, useNavigate, Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { ChevronLeft, Play, CheckCircle, Lock, Menu, X, BookOpen, CheckCircle2 } from 'lucide-react';
import Markdown from 'react-markdown';
import { updateCourseProgress, logActivity, getLessonById, getCourseById, getCourseCurriculum, Lesson, Course, Module } from '../services/firestoreService';

export default function LessonPlayer() {
  const { id } = useParams();
  const { user, firebaseUser } = useAuth();
  const navigate = useNavigate();
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [course, setCourse] = useState<Course & { modules?: Module[] } | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isCompleting, setIsCompleting] = useState(false);

  useEffect(() => {
    if (!id) return;
    
    const loadData = async () => {
      try {
        const lessonData = await getLessonById(id);
        if (!lessonData) throw new Error('Lesson not found');
        setLesson(lessonData);

        const courseData = await getCourseById(lessonData.courseId);
        if (!courseData) throw new Error('Course not found');
        
        const modules = await getCourseCurriculum(lessonData.courseId);
        setCourse({ ...courseData, modules });

        if (firebaseUser) {
          logActivity(firebaseUser.uid, {
            type: 'video',
            courseId: lessonData.courseId,
            courseTitle: courseData.title,
          });
        }
      } catch (err) {
        console.error(err);
        navigate('/dashboard');
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, [id, firebaseUser, navigate]);

  const handleCompleteLesson = async () => {
    if (!firebaseUser || !course || !lesson || !course.modules) return;
    
    setIsCompleting(true);
    try {
      const allLessons = course.modules.flatMap(m => m.lessons || []);
      const totalLessons = allLessons.length;
      
      // Calculate progress properly
      // In a real app, we'd track specific lesson IDs, but for now we'll just increment
      await updateCourseProgress(
        firebaseUser.uid, 
        course.id!, 
        1, // This should be calculated properly from a set of completed lesson IDs
        totalLessons, 
        lesson.id!
      );
      
      // Find next lesson
      let nextLessonId = null;
      let foundCurrent = false;
      for (const mod of course.modules) {
        for (const l of mod.lessons || []) {
          if (foundCurrent) {
            nextLessonId = l.id;
            break;
          }
          if (l.id === id) foundCurrent = true;
        }
        if (nextLessonId) break;
      }

      if (nextLessonId) {
        navigate(`/lessons/${nextLessonId}`);
      } else {
        navigate('/dashboard');
      }
    } catch (error) {
      console.error('Failed to complete lesson:', error);
    } finally {
      setIsCompleting(false);
    }
  };

  if (isLoading) return <div className="min-h-screen bg-zinc-900 flex items-center justify-center text-white">Loading...</div>;

  return (
    <div className="min-h-screen bg-white flex flex-col">
      {/* Top Bar */}
      <header className="h-16 bg-zinc-900 text-white flex items-center justify-between px-4 md:px-8 border-b border-white/10">
        <div className="flex items-center gap-4">
          <Link to="/dashboard" className="p-2 hover:bg-white/10 rounded-lg transition-colors">
            <ChevronLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-sm font-bold line-clamp-1">{course?.title}</h1>
            <p className="text-[10px] text-zinc-400 uppercase tracking-widest font-bold">{lesson?.title}</p>
          </div>
        </div>
        <button 
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className="p-2 hover:bg-white/10 rounded-lg transition-colors md:hidden"
        >
          {isSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </header>

      <div className="flex-1 flex overflow-hidden">
        {/* Main Content */}
        <main className="flex-1 overflow-y-auto bg-zinc-50">
          <div className="max-w-5xl mx-auto p-4 md:p-8">
            <div className="aspect-video bg-black rounded-3xl overflow-hidden shadow-2xl mb-8">
              <iframe
                src={lesson?.videoUrl}
                className="w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
            
            <div className="bg-white rounded-3xl p-8 shadow-sm border border-zinc-200">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-zinc-900">{lesson?.title}</h2>
                <button
                  onClick={handleCompleteLesson}
                  disabled={isCompleting}
                  className="flex items-center gap-2 px-6 py-3 bg-emerald-600 text-white font-bold rounded-xl hover:bg-emerald-700 transition-all disabled:opacity-50"
                >
                  <CheckCircle2 className="w-5 h-5" />
                  Complete & Next
                </button>
              </div>
              <div className="prose prose-zinc max-w-none">
                <Markdown>{lesson?.content}</Markdown>
              </div>
            </div>
          </div>
        </main>

        {/* Sidebar Curriculum */}
        <aside className={cn(
          "w-80 bg-white border-l border-zinc-200 overflow-y-auto transition-all duration-300",
          isSidebarOpen ? "translate-x-0" : "translate-x-full fixed right-0 h-full z-50 md:relative md:translate-x-0",
          !isSidebarOpen && "md:w-0 md:opacity-0"
        )}>
          <div className="p-6 border-b border-zinc-100">
            <h3 className="font-bold text-zinc-900 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-indigo-600" />
              Course Content
            </h3>
          </div>
          <div className="divide-y divide-zinc-100">
            {course?.modules.map((mod: any, i: number) => (
              <div key={mod.id}>
                <div className="bg-zinc-50 px-6 py-3 text-xs font-bold text-zinc-500 uppercase tracking-wider">
                  Module {i + 1}: {mod.title}
                </div>
                <div className="divide-y divide-zinc-50">
                    {mod.lessons?.map((l: any) => (
                      <button
                        key={l.id}
                        onClick={() => navigate(`/lessons/${l.id}`)}
                        className={cn(
                          "w-full px-6 py-4 flex items-center gap-3 text-left hover:bg-zinc-50 transition-colors",
                          l.id === id ? "bg-indigo-50 border-r-4 border-indigo-600" : ""
                        )}
                      >
                        {l.id === id ? (
                          <Play className="w-4 h-4 text-indigo-600 fill-current" />
                        ) : (
                          <CheckCircle className="w-4 h-4 text-zinc-300" />
                        )}
                        <span className={cn(
                          "text-sm font-medium",
                          l.id === id ? "text-indigo-600" : "text-zinc-600"
                        )}>
                          {l.title}
                        </span>
                      </button>
                    ))}
                </div>
              </div>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}
