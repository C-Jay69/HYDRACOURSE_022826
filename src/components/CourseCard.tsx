import { Link } from 'react-router-dom';
import { formatPrice } from '../lib/utils';
import { PlayCircle, Clock, Users } from 'lucide-react';
import { Course } from '../services/firestoreService';

interface CourseCardProps {
  course: Course;
}

export default function CourseCard({ course }: CourseCardProps) {
  return (
    <Link 
      to={`/courses/${course.id}`}
      className="group bg-white rounded-2xl border border-zinc-200 overflow-hidden hover:shadow-xl hover:border-indigo-200 transition-all duration-300 flex flex-col"
    >
      <div className="aspect-video relative overflow-hidden">
        <img 
          src={course.thumbnail} 
          alt={course.title}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        {course.price === 0 && (
          <div className="absolute top-3 left-3 px-2 py-1 bg-emerald-500 text-white text-[10px] font-bold uppercase tracking-wider rounded">
            Free
          </div>
        )}
      </div>
      <div className="p-5 flex-1 flex flex-col">
        <h3 className="text-lg font-bold text-zinc-900 group-hover:text-indigo-600 transition-colors line-clamp-1">
          {course.title}
        </h3>
        <p className="mt-2 text-zinc-600 text-sm line-clamp-2 flex-1">
          {course.description}
        </p>
        <div className="mt-4 pt-4 border-t border-zinc-100 flex items-center justify-between">
          <div className="flex items-center gap-3 text-zinc-400 text-xs">
            <span className="flex items-center gap-1">
              <PlayCircle className="w-3 h-3" />
              12 Lessons
            </span>
            <span className="flex items-center gap-1">
              <Users className="w-3 h-3" />
              1.2k
            </span>
          </div>
          <span className="text-lg font-bold text-zinc-900">
            {formatPrice(course.price)}
          </span>
        </div>
      </div>
    </Link>
  );
}
