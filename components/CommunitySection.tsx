
import React, { useState, useEffect, useRef } from 'react';
import { Post, Comment, Notification } from '../types';
import { 
  MessageSquare, 
  Send, 
  User, 
  PlusCircle, 
  ChevronLeft, 
  ThumbsUp, 
  Tag,
  Search,
  Bell,
  BellRing,
  Trash2,
  CheckCircle2
} from 'lucide-react';

const CATEGORIES = ["Analisis Pasar", "Strategi Investasi", "Tips Pemula", "Diskusi Umum"];
const CURRENT_USER = 'InvestorAnonym';

export const CommunitySection: React.FC = () => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showNewPostForm, setShowNewPostForm] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  const notificationRef = useRef<HTMLDivElement>(null);

  // Form states
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [newCategory, setNewCategory] = useState(CATEGORIES[0]);
  const [newComment, setNewComment] = useState('');

  useEffect(() => {
    // Load Posts
    const savedPosts = localStorage.getItem('emaspintar_community');
    if (savedPosts) {
      setPosts(JSON.parse(savedPosts));
    } else {
      const initialPosts: Post[] = [
        {
          id: '1',
          title: 'Strategi DCA Emas di Tahun 2024',
          content: 'Apakah menurut kalian melakukan Dollar Cost Averaging sekarang masih worth it mengingat harga sedang ATH?',
          author: 'BudiEmas',
          category: 'Strategi Investasi',
          timestamp: Date.now() - 3600000 * 5,
          likes: 12,
          comments: [
            { id: 'c1', author: 'SultanMuda', content: 'Tetap worth it buat jangka panjang gan!', timestamp: Date.now() - 3600000 * 2 }
          ]
        },
        {
          id: '2',
          title: 'Prediksi Harga Akhir Bulan',
          content: 'Melihat tren global, sepertinya emas bakal koreksi dikit sebelum lanjut naik lagi.',
          author: CURRENT_USER,
          category: 'Analisis Pasar',
          timestamp: Date.now() - 86400000,
          likes: 24,
          comments: []
        }
      ];
      setPosts(initialPosts);
      localStorage.setItem('emaspintar_community', JSON.stringify(initialPosts));
    }

    // Load Notifications
    const savedNotifs = localStorage.getItem('emaspintar_notifications');
    if (savedNotifs) {
      setNotifications(JSON.parse(savedNotifs));
    }

    // Click outside handler for notifications
    const handleClickOutside = (event: MouseEvent) => {
      if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const savePosts = (updatedPosts: Post[]) => {
    setPosts(updatedPosts);
    localStorage.setItem('emaspintar_community', JSON.stringify(updatedPosts));
  };

  const saveNotifications = (updatedNotifs: Notification[]) => {
    setNotifications(updatedNotifs);
    localStorage.setItem('emaspintar_notifications', JSON.stringify(updatedNotifs));
  };

  const handleCreatePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !newContent) return;

    const newPost: Post = {
      id: Date.now().toString(),
      title: newTitle,
      content: newContent,
      author: CURRENT_USER,
      category: newCategory,
      timestamp: Date.now(),
      likes: 0,
      comments: []
    };

    savePosts([newPost, ...posts]);
    setNewTitle('');
    setNewContent('');
    setShowNewPostForm(false);
  };

  const handleAddComment = (postId: string) => {
    if (!newComment) return;
    
    let targetPostAuthor = '';
    let targetPostTitle = '';

    const updated = posts.map(p => {
      if (p.id === postId) {
        targetPostAuthor = p.author;
        targetPostTitle = p.title;
        return {
          ...p,
          comments: [...p.comments, {
            id: Date.now().toString(),
            author: CURRENT_USER,
            content: newComment,
            timestamp: Date.now()
          }]
        };
      }
      return p;
    });

    savePosts(updated);

    // If I comment on my own post, don't notify myself (or simulate notifying the author)
    // For this demo: If someone comments on a post authored by CURRENT_USER, we add a notification
    if (targetPostAuthor === CURRENT_USER) {
      const newNotif: Notification = {
        id: Date.now().toString(),
        postId: postId,
        message: `Seseorang mengomentari postingan Anda: "${targetPostTitle}"`,
        author: CURRENT_USER,
        timestamp: Date.now(),
        isRead: false
      };
      saveNotifications([newNotif, ...notifications]);
    }

    setNewComment('');
  };

  const handleLike = (postId: string) => {
    const updated = posts.map(p => {
      if (p.id === postId) return { ...p, likes: p.likes + 1 };
      return p;
    });
    savePosts(updated);
  };

  const markAsRead = (notifId: string) => {
    const updated = notifications.map(n => n.id === notifId ? { ...n, isRead: true } : n);
    saveNotifications(updated);
  };

  const deleteNotification = (e: React.MouseEvent, notifId: string) => {
    e.stopPropagation();
    const updated = notifications.filter(n => n.id !== notifId);
    saveNotifications(updated);
  };

  const clearAllNotifications = () => {
    saveNotifications([]);
    setShowNotifications(false);
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const filteredPosts = posts.filter(p => 
    p.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
    p.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const selectedPost = posts.find(p => p.id === selectedPostId);

  return (
    <div className="animate-in fade-in duration-500 relative">
      {/* Community Header & Notification Bell */}
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <MessageSquare className="w-6 h-6 text-amber-500" />
          Diskusi Komunitas
        </h2>
        
        <div className="relative" ref={notificationRef}>
          <button 
            onClick={() => setShowNotifications(!showNotifications)}
            className={`p-3 rounded-xl border transition-all relative ${
              showNotifications ? 'bg-amber-500 border-amber-400 text-white' : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white'
            }`}
          >
            {unreadCount > 0 ? <BellRing className="w-5 h-5" /> : <Bell className="w-5 h-5" />}
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-rose-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-slate-900 animate-bounce">
                {unreadCount}
              </span>
            )}
          </button>

          {/* Notifications Dropdown */}
          {showNotifications && (
            <div className="absolute right-0 mt-3 w-80 md:w-96 bg-slate-800 border border-slate-700 rounded-2xl shadow-2xl z-50 overflow-hidden animate-in zoom-in-95 duration-200">
              <div className="p-4 border-b border-slate-700 flex items-center justify-between bg-slate-800/50">
                <h3 className="font-bold text-white text-sm">Notifikasi</h3>
                {notifications.length > 0 && (
                  <button 
                    onClick={clearAllNotifications}
                    className="text-[10px] text-slate-500 hover:text-rose-400 uppercase font-bold tracking-widest transition-colors"
                  >
                    Hapus Semua
                  </button>
                )}
              </div>
              <div className="max-h-[400px] overflow-y-auto">
                {notifications.length > 0 ? (
                  notifications.map(notif => (
                    <div 
                      key={notif.id}
                      onClick={() => {
                        setSelectedPostId(notif.postId);
                        markAsRead(notif.id);
                        setShowNotifications(false);
                      }}
                      className={`p-4 border-b border-slate-700/50 cursor-pointer transition-colors relative group ${
                        notif.isRead ? 'bg-transparent' : 'bg-amber-500/5 border-l-2 border-l-amber-500'
                      } hover:bg-slate-700/50`}
                    >
                      <div className="flex justify-between items-start gap-2">
                        <p className={`text-xs leading-relaxed ${notif.isRead ? 'text-slate-400' : 'text-slate-200 font-medium'}`}>
                          {notif.message}
                        </p>
                        <button 
                          onClick={(e) => deleteNotification(e, notif.id)}
                          className="p-1 text-slate-600 hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <span className="text-[10px] text-slate-500 mt-2 block">
                        {new Date(notif.timestamp).toLocaleTimeString('id-ID')}
                      </span>
                    </div>
                  ))
                ) : (
                  <div className="p-10 text-center">
                    <CheckCircle2 className="w-10 h-10 text-slate-700 mx-auto mb-3" />
                    <p className="text-sm text-slate-500">Semua sudah beres. Tidak ada notifikasi baru.</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {selectedPostId ? (
        // Detailed Thread View
        <div className="space-y-6">
          <button 
            onClick={() => setSelectedPostId(null)}
            className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors mb-4"
          >
            <ChevronLeft className="w-5 h-5" /> Kembali ke Daftar
          </button>

          {selectedPost && (
            <div className="bg-slate-800/50 border border-slate-700 rounded-2xl overflow-hidden shadow-xl shadow-black/20">
              <div className="p-6 md:p-8">
                <div className="flex items-center gap-2 mb-4">
                  <span className="px-3 py-1 bg-amber-500/10 text-amber-500 text-xs font-bold rounded-full uppercase border border-amber-500/20">
                    {selectedPost.category}
                  </span>
                  <span className="text-slate-500 text-xs">•</span>
                  <span className="text-slate-400 text-xs">{new Date(selectedPost.timestamp).toLocaleString('id-ID')}</span>
                </div>
                <h2 className="text-2xl font-bold text-white mb-4">{selectedPost.title}</h2>
                <p className="text-slate-300 leading-relaxed mb-8">{selectedPost.content}</p>
                <div className="flex items-center justify-between pt-6 border-t border-slate-700">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center text-slate-300 border border-slate-600 shadow-inner">
                      <User className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-white">{selectedPost.author}</div>
                      <div className="text-xs text-slate-500">Member Komunitas</div>
                    </div>
                  </div>
                  <button 
                    onClick={() => handleLike(selectedPost.id)}
                    className="flex items-center gap-2 px-4 py-2 rounded-full bg-slate-700/50 hover:bg-slate-700 text-slate-300 transition-colors border border-slate-600"
                  >
                    <ThumbsUp className="w-4 h-4" /> {selectedPost.likes}
                  </button>
                </div>
              </div>

              {/* Comments Section */}
              <div className="bg-slate-900/50 p-6 md:p-8 space-y-6">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <MessageSquare className="w-5 h-5 text-amber-500" /> Komentar ({selectedPost.comments.length})
                </h3>
                
                <div className="space-y-4">
                  {selectedPost.comments.map(comment => (
                    <div key={comment.id} className="p-4 bg-slate-800 border border-slate-700 rounded-xl shadow-sm">
                      <div className="flex justify-between items-start mb-2">
                        <span className={`font-bold text-sm ${comment.author === CURRENT_USER ? 'text-amber-400' : 'text-slate-200'}`}>
                          {comment.author} {comment.author === CURRENT_USER && '(Anda)'}
                        </span>
                        <span className="text-[10px] text-slate-500">{new Date(comment.timestamp).toLocaleTimeString('id-ID')}</span>
                      </div>
                      <p className="text-sm text-slate-300">{comment.content}</p>
                    </div>
                  ))}
                  {selectedPost.comments.length === 0 && (
                    <div className="text-center py-6 text-slate-500 text-sm italic">Belum ada komentar. Jadi yang pertama!</div>
                  )}
                </div>

                <div className="mt-8 flex gap-3">
                  <input 
                    type="text" 
                    placeholder="Tulis komentar..."
                    className="flex-1 bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-amber-500/50 placeholder:text-slate-600 shadow-inner"
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleAddComment(selectedPost.id)}
                  />
                  <button 
                    onClick={() => handleAddComment(selectedPost.id)}
                    className="p-3 bg-amber-600 hover:bg-amber-700 text-white rounded-xl transition-all active:scale-95 shadow-lg shadow-amber-900/20"
                  >
                    <Send className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        // List View
        <div className="space-y-6">
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-slate-800/30 p-4 rounded-2xl border border-slate-700/50">
            <div className="relative w-full md:w-96">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
              <input 
                type="text" 
                placeholder="Cari topik atau kategori..."
                className="w-full bg-slate-800/50 border border-slate-700 rounded-xl pl-10 pr-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-amber-500/50 transition-all shadow-inner"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <button 
              onClick={() => setShowNewPostForm(!showNewPostForm)}
              className="w-full md:w-auto flex items-center justify-center gap-2 px-6 py-2.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl font-bold transition-all shadow-lg shadow-amber-900/20 active:scale-95"
            >
              <PlusCircle className="w-5 h-5" /> Topik Baru
            </button>
          </div>

          {showNewPostForm && (
            <div className="bg-slate-800 border border-amber-500/30 p-6 rounded-2xl animate-in slide-in-from-top-2 shadow-xl shadow-black/30">
              <h3 className="text-lg font-bold text-white mb-4">Buat Diskusi Baru</h3>
              <form onSubmit={handleCreatePost} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs text-slate-400 uppercase font-bold tracking-wider">Judul Topik</label>
                    <input 
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-amber-500/30 focus:outline-none" 
                      placeholder="Contoh: Prediksi Emas Besok"
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs text-slate-400 uppercase font-bold tracking-wider">Kategori</label>
                    <select 
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-amber-500/30 focus:outline-none"
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value)}
                    >
                      {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-xs text-slate-400 uppercase font-bold tracking-wider">Isi Diskusi</label>
                  <textarea 
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-white h-24 resize-none focus:ring-2 focus:ring-amber-500/30 focus:outline-none" 
                    placeholder="Apa yang ingin kamu bahas?"
                    value={newContent}
                    onChange={(e) => setNewContent(e.target.value)}
                    required
                  />
                </div>
                <div className="flex justify-end gap-3">
                  <button 
                    type="button" 
                    onClick={() => setShowNewPostForm(false)}
                    className="px-4 py-2 text-slate-400 hover:text-white transition-colors"
                  >
                    Batal
                  </button>
                  <button 
                    type="submit"
                    className="px-6 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg font-bold shadow-lg shadow-amber-900/10 active:scale-95 transition-all"
                  >
                    Posting Sekarang
                  </button>
                </div>
              </form>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4">
            {filteredPosts.map(post => (
              <div 
                key={post.id} 
                onClick={() => setSelectedPostId(post.id)}
                className="group bg-slate-800/40 border border-slate-700 hover:border-amber-500/50 p-6 rounded-2xl transition-all cursor-pointer hover:shadow-xl hover:shadow-amber-500/5 hover:-translate-y-0.5"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-[10px] font-bold text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20 uppercase">
                        {post.category}
                      </span>
                      <span className="text-xs text-slate-500">{new Date(post.timestamp).toLocaleDateString('id-ID')}</span>
                    </div>
                    <h3 className="text-lg font-bold text-white group-hover:text-amber-400 transition-colors">{post.title}</h3>
                    <p className="text-sm text-slate-400 line-clamp-1 mt-1">{post.content}</p>
                  </div>
                  <div className="flex items-center gap-4 text-slate-500 shrink-0">
                    <div className="flex items-center gap-1.5">
                      <MessageSquare className="w-4 h-4" />
                      <span className="text-sm font-medium">{post.comments.length}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <ThumbsUp className="w-4 h-4" />
                      <span className="text-sm font-medium">{post.likes}</span>
                    </div>
                    <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-slate-400 border border-slate-600 shadow-inner">
                      <User className="w-5 h-5" />
                    </div>
                  </div>
                </div>
              </div>
            ))}
            {filteredPosts.length === 0 && (
              <div className="text-center py-20 border-2 border-dashed border-slate-800 rounded-2xl">
                <Search className="w-12 h-12 text-slate-700 mx-auto mb-4" />
                <p className="text-slate-500 font-medium">Tidak ada diskusi yang ditemukan.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
