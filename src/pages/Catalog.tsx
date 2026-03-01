import { useState, useEffect } from 'react';
import CourseCard from '../components/CourseCard';
import { Search, Filter } from 'lucide-react';
import { subscribeToPublishedCourses, Course } from '../services/firestoreService';

export default function Catalog() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = subscribeToPublishedCourses((data) => {
      setCourses(data);
      setIsLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const filteredCourses = courses.filter((c: Course) => 
    c.title.toLowerCase().includes(search.toLowerCase()) ||
    c.description.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-zinc-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
          <div>
            <h1 className="text-4xl font-bold text-zinc-900 mb-2">Course Catalog</h1>
            <p className="text-zinc-600">Explore our wide range of professional courses.</p>
          </div>
          
          <div className="flex gap-4">
            <div className="relative flex-1 md:w-80">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
              <input
                type="text"
                placeholder="Search courses..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-white border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
              />
            </div>
            <button className="p-2 bg-white border border-zinc-200 rounded-xl hover:bg-zinc-50 transition-colors">
              <Filter className="w-5 h-5 text-zinc-600" />
            </button>
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="h-80 bg-zinc-200 rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : filteredCourses.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {filteredCourses.map((course: any) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <p className="text-zinc-500 text-lg">No courses found matching your search.</p>
          </div>
        )}
      </div>
    </div>
  );
}
