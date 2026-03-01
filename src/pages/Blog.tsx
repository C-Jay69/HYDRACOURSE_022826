import { useState, useEffect } from 'react';
import { collection, query, where, orderBy, onSnapshot } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Post } from '../services/firestoreService';
import { Calendar, User, ChevronRight, FileText } from 'lucide-react';
import Markdown from 'react-markdown';
import { Link } from 'react-router-dom';

export default function Blog() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const q = query(
      collection(db, 'posts'), 
      where('status', '==', 'published'), 
      orderBy('createdAt', 'desc')
    );
    
    const unsubscribe = onSnapshot(q, (snap) => {
      setPosts(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Post)));
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (isLoading) return (
    <div className="min-h-screen bg-zinc-50 flex items-center justify-center">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
    </div>
  );

  return (
    <div className="min-h-screen bg-zinc-50 py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-6xl font-extrabold text-zinc-900 tracking-tight mb-6">
            Latest from our blog
          </h1>
          <p className="text-xl text-zinc-600 max-w-2xl mx-auto">
            Stay updated with the latest news, tutorials, and success stories from the Lumina community.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {posts.map((post) => (
            <article key={post.id} className="bg-white rounded-3xl border border-zinc-200 shadow-sm overflow-hidden hover:shadow-xl transition-all group flex flex-col">
              <div className="p-8 flex-1">
                <div className="flex items-center gap-4 mb-6">
                  <div className="p-2 bg-indigo-50 rounded-lg">
                    <FileText className="w-5 h-5 text-indigo-600" />
                  </div>
                  <div className="flex items-center gap-2 text-xs font-bold text-zinc-400 uppercase tracking-widest">
                    <Calendar className="w-3 h-3" />
                    {post.createdAt?.toDate().toLocaleDateString()}
                  </div>
                </div>
                <h2 className="text-2xl font-bold text-zinc-900 mb-4 group-hover:text-indigo-600 transition-colors">
                  {post.title}
                </h2>
                <div className="text-zinc-600 line-clamp-3 mb-6 text-sm">
                  <Markdown>{post.content}</Markdown>
                </div>
              </div>
              <div className="p-8 pt-0 mt-auto">
                <Link 
                  to={`/blog/${post.id}`}
                  className="flex items-center gap-2 text-sm font-bold text-indigo-600 hover:gap-3 transition-all"
                >
                  Read More
                  <ChevronRight className="w-4 h-4" />
                </Link>
              </div>
            </article>
          ))}
        </div>

        {posts.length === 0 && (
          <div className="text-center py-24 bg-white rounded-3xl border border-zinc-200 shadow-sm">
            <p className="text-zinc-500">No blog posts yet. Check back soon!</p>
          </div>
        )}
      </div>
    </div>
  );
}
