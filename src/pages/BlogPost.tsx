import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Post } from '../services/firestoreService';
import { Calendar, ChevronLeft, FileText, Share2, Bookmark } from 'lucide-react';
import Markdown from 'react-markdown';

export default function BlogPost() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [post, setPost] = useState<Post | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    
    const fetchPost = async () => {
      const postRef = doc(db, 'posts', id);
      const snap = await getDoc(postRef);
      if (snap.exists()) {
        setPost({ id: snap.id, ...snap.data() } as Post);
      } else {
        navigate('/blog');
      }
      setIsLoading(false);
    };

    fetchPost();
  }, [id, navigate]);

  if (isLoading) return (
    <div className="min-h-screen bg-zinc-50 flex items-center justify-center">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
    </div>
  );

  if (!post) return null;

  return (
    <div className="min-h-screen bg-zinc-50 py-24">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link 
          to="/blog"
          className="flex items-center gap-2 text-zinc-500 hover:text-zinc-900 transition-colors mb-12 font-medium"
        >
          <ChevronLeft className="w-4 h-4" />
          Back to Blog
        </Link>

        <article className="bg-white rounded-[40px] border border-zinc-200 shadow-xl overflow-hidden">
          <div className="p-8 md:p-16">
            <div className="flex items-center justify-between mb-12">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-indigo-50 rounded-2xl">
                  <FileText className="w-6 h-6 text-indigo-600" />
                </div>
                <div>
                  <div className="flex items-center gap-2 text-xs font-bold text-zinc-400 uppercase tracking-widest mb-1">
                    <Calendar className="w-3 h-3" />
                    {post.createdAt?.toDate().toLocaleDateString()}
                  </div>
                  <p className="text-sm font-bold text-zinc-900">Lumina Academy</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button className="p-3 hover:bg-zinc-50 rounded-2xl transition-colors text-zinc-400 hover:text-zinc-900">
                  <Share2 className="w-5 h-5" />
                </button>
                <button className="p-3 hover:bg-zinc-50 rounded-2xl transition-colors text-zinc-400 hover:text-zinc-900">
                  <Bookmark className="w-5 h-5" />
                </button>
              </div>
            </div>

            <h1 className="text-4xl md:text-6xl font-extrabold text-zinc-900 tracking-tight mb-12 leading-tight">
              {post.title}
            </h1>

            <div className="prose prose-zinc prose-lg max-w-none">
              <Markdown>{post.content}</Markdown>
            </div>
          </div>
        </article>
      </div>
    </div>
  );
}
