import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Save, ChevronLeft, Plus, Trash2, GripVertical, Play, FileText } from 'lucide-react';

export default function AdminCourseEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token, user } = useAuth();
  const isNew = !id;

  const [course, setCourse] = useState({
    title: '',
    description: '',
    price: 0,
    is_free: false,
    thumbnail: 'https://picsum.photos/seed/new/800/600',
    status: 'draft'
  });

  useEffect(() => {
    if (!isNew && token && user) {
      fetch(`/api/courses/${id}`)
        .then(res => res.json())
        .then(data => setCourse(data));
    }
  }, [id, isNew, token, user]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const url = isNew ? '/api/admin/courses' : `/api/admin/courses/${id}`;
    const method = isNew ? 'POST' : 'PUT';

    const res = await fetch(url, {
      method,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
        'x-user-email': user?.email || ''
      },
      body: JSON.stringify(course)
    });

    if (res.ok) {
      navigate('/admin/courses');
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate(-1)} className="p-2 hover:bg-zinc-100 rounded-xl transition-all">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-3xl font-bold text-zinc-900">{isNew ? 'Create Course' : 'Edit Course'}</h1>
            <p className="text-zinc-500">Configure your course details and curriculum.</p>
          </div>
        </div>
        <button
          onClick={handleSave}
          className="flex items-center gap-2 px-8 py-3 bg-indigo-600 text-white font-bold rounded-2xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200"
        >
          <Save className="w-5 h-5" />
          Save Changes
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white p-8 rounded-3xl border border-zinc-200 shadow-sm space-y-6">
            <h3 className="text-lg font-bold text-zinc-900">Basic Information</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-zinc-700 mb-2">Course Title</label>
                <input
                  type="text"
                  value={course.title}
                  onChange={e => setCourse({ ...course, title: e.target.value })}
                  className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="e.g. Mastering React 19"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-zinc-700 mb-2">Description</label>
                <textarea
                  rows={4}
                  value={course.description}
                  onChange={e => setCourse({ ...course, description: e.target.value })}
                  className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="What will students learn?"
                />
              </div>
            </div>
          </div>

          {!isNew && (
            <div className="bg-white p-8 rounded-3xl border border-zinc-200 shadow-sm space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-zinc-900">Curriculum</h3>
                <button className="flex items-center gap-2 text-sm font-bold text-indigo-600 hover:underline">
                  <Plus className="w-4 h-4" />
                  Add Module
                </button>
              </div>
              
              <div className="space-y-4">
                <p className="text-sm text-zinc-500 italic">Curriculum builder coming soon. For now, use the API to add modules and lessons.</p>
              </div>
            </div>
          )}
        </div>

        <div className="space-y-8">
          <div className="bg-white p-8 rounded-3xl border border-zinc-200 shadow-sm space-y-6">
            <h3 className="text-lg font-bold text-zinc-900">Publishing</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-zinc-700 mb-2">Status</label>
                <select
                  value={course.status}
                  onChange={e => setCourse({ ...course, status: e.target.value })}
                  className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                  <option value="archived">Archived</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-bold text-zinc-700 mb-2">Price ($)</label>
                <input
                  type="number"
                  value={course.price}
                  onChange={e => setCourse({ ...course, price: parseFloat(e.target.value) })}
                  className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="is_free"
                  checked={course.is_free}
                  onChange={e => setCourse({ ...course, is_free: e.target.checked })}
                  className="w-4 h-4 text-indigo-600 rounded"
                />
                <label htmlFor="is_free" className="text-sm font-medium text-zinc-700">This is a free course</label>
              </div>
            </div>
          </div>

          <div className="bg-white p-8 rounded-3xl border border-zinc-200 shadow-sm space-y-6">
            <h3 className="text-lg font-bold text-zinc-900">Thumbnail</h3>
            <div className="aspect-video rounded-2xl overflow-hidden border border-zinc-100">
              <img src={course.thumbnail} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
            </div>
            <input
              type="text"
              value={course.thumbnail}
              onChange={e => setCourse({ ...course, thumbnail: e.target.value })}
              className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl text-xs"
              placeholder="Image URL"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
