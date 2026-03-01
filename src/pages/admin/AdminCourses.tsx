import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Plus, Edit2, Trash2, Eye, Loader2, AlertCircle } from 'lucide-react';
import { formatPrice } from '../../lib/utils';
import { Link } from 'react-router-dom';
import { subscribeToAllCourses, saveCourse, deleteCourse, Course } from '../../services/firestoreService';
import Modal from '../../components/Modal';

export default function AdminCourses() {
  const { firebaseUser } = useAuth();
  const [courses, setCourses] = useState<Course[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [editingCourse, setEditingCourse] = useState<Partial<Course> | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!firebaseUser) return;

    const unsubscribe = subscribeToAllCourses((allCourses) => {
      setCourses(allCourses);
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, [firebaseUser]);

  const handleOpenModal = (course?: Course) => {
    if (course) {
      setEditingCourse(course);
    } else {
      setEditingCourse({
        title: '',
        description: '',
        price: 0,
        status: 'draft',
        thumbnail: 'https://picsum.photos/seed/course/800/600',
        totalLessons: 0,
        totalDuration: 0
      });
    }
    setIsModalOpen(true);
  };

  const handleSave = async () => {
    if (!editingCourse || !firebaseUser) return;
    setIsSaving(true);
    try {
      await saveCourse({
        ...editingCourse,
        createdBy: editingCourse.createdBy || firebaseUser.uid
      });
      setIsModalOpen(false);
      setEditingCourse(null);
    } catch (error) {
      console.error('Failed to save course:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteId) return;
    setIsDeleting(true);
    try {
      await deleteCourse(deleteId);
      setDeleteId(null);
    } catch (error) {
      console.error('Failed to delete course:', error);
    } finally {
      setIsDeleting(false);
    }
  };

  if (isLoading) return (
    <div className="min-h-[400px] flex items-center justify-center">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
    </div>
  );

  return (
    <div className="space-y-8">
      {/* Add/Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => !isSaving && setIsModalOpen(false)}
        title={editingCourse?.id ? 'Edit Course' : 'Create New Course'}
        footer={
          <>
            <button
              onClick={() => setIsModalOpen(false)}
              disabled={isSaving}
              className="px-6 py-2 text-sm font-bold text-zinc-600 hover:bg-zinc-100 rounded-xl transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={isSaving}
              className="px-6 py-2 text-sm font-bold bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-all flex items-center gap-2 disabled:opacity-50"
            >
              {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Save Course'}
            </button>
          </>
        }
      >
        <div className="space-y-4 max-h-[60vh] overflow-y-auto px-1">
          <div>
            <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">Title</label>
            <input
              type="text"
              value={editingCourse?.title || ''}
              onChange={e => setEditingCourse({ ...editingCourse, title: e.target.value })}
              className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="Course Title"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">Description</label>
            <textarea
              rows={3}
              value={editingCourse?.description || ''}
              onChange={e => setEditingCourse({ ...editingCourse, description: e.target.value })}
              className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="Course Description"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">Price ($)</label>
              <input
                type="number"
                value={editingCourse?.price || 0}
                onChange={e => setEditingCourse({ ...editingCourse, price: parseFloat(e.target.value) })}
                className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">Status</label>
              <select
                value={editingCourse?.status || 'draft'}
                onChange={e => setEditingCourse({ ...editingCourse, status: e.target.value as any })}
                className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="draft">Draft</option>
                <option value="active">Active</option>
                <option value="archived">Archived</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">Thumbnail URL</label>
            <input
              type="text"
              value={editingCourse?.thumbnail || ''}
              onChange={e => setEditingCourse({ ...editingCourse, thumbnail: e.target.value })}
              className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-xs"
            />
          </div>
        </div>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={!!deleteId}
        onClose={() => !isDeleting && setDeleteId(null)}
        title="Archive Course"
        footer={
          <>
            <button
              onClick={() => setDeleteId(null)}
              disabled={isDeleting}
              className="px-6 py-2 text-sm font-bold text-zinc-600 hover:bg-zinc-100 rounded-xl transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={confirmDelete}
              disabled={isDeleting}
              className="px-6 py-2 text-sm font-bold bg-red-600 text-white rounded-xl hover:bg-red-700 transition-all flex items-center gap-2 disabled:opacity-50"
            >
              {isDeleting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Archive Course'}
            </button>
          </>
        }
      >
        <div className="flex items-center gap-4 text-amber-600 bg-amber-50 p-4 rounded-2xl border border-amber-100">
          <AlertCircle className="w-6 h-6 flex-shrink-0" />
          <p className="text-sm font-medium">
            Are you sure you want to archive this course? It will no longer be visible to students, but existing enrollments will remain.
          </p>
        </div>
      </Modal>

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-zinc-900">Manage Courses</h1>
          <p className="text-zinc-500">Create, edit and manage your learning content.</p>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white font-bold rounded-2xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200"
        >
          <Plus className="w-5 h-5" />
          New Course
        </button>
      </div>

      <div className="bg-white rounded-3xl border border-zinc-200 shadow-sm overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-zinc-50 border-b border-zinc-200">
            <tr>
              <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-wider">Course</th>
              <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-wider">Price</th>
              <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-wider">Status</th>
              <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-wider text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100">
            {courses.map((course) => (
              <tr key={course.id} className="group hover:bg-zinc-50 transition-colors">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-4">
                    <img src={course.thumbnail} className="w-16 h-10 object-cover rounded-lg" referrerPolicy="no-referrer" />
                    <div>
                      <p className="text-sm font-bold text-zinc-900">{course.title}</p>
                      <p className="text-[10px] text-zinc-400 font-mono">ID: {course.id?.substring(0, 8)}</p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 text-sm font-bold text-zinc-900">
                  {formatPrice(course.price)}
                </td>
                <td className="px-6 py-4">
                  <span className={cn(
                    "px-2 py-1 text-[10px] font-bold uppercase rounded",
                    course.status === 'active' ? "bg-emerald-100 text-emerald-700" : 
                    course.status === 'draft' ? "bg-zinc-100 text-zinc-600" : "bg-red-100 text-red-700"
                  )}>
                    {course.status}
                  </span>
                </td>
                <td className="px-6 py-4 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <Link 
                      to={`/courses/${course.id}`}
                      className="p-2 text-zinc-400 hover:text-indigo-600 transition-colors"
                    >
                      <Eye className="w-4 h-4" />
                    </Link>
                    <button 
                      onClick={() => handleOpenModal(course)}
                      className="p-2 text-zinc-400 hover:text-indigo-600 transition-colors"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => setDeleteId(course.id || null)}
                      className="p-2 text-zinc-400 hover:text-red-600 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {courses.length === 0 && (
              <tr>
                <td colSpan={4} className="px-6 py-12 text-center text-zinc-500 text-sm">No courses found.</td>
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
