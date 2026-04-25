import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { auth, googleProvider, rtdb } from '../lib/firebase';
import { signInWithPopup, onAuthStateChanged, User, signOut } from 'firebase/auth';
import { ref, onValue } from 'firebase/database';
import { LogIn, LogOut, Mail, Clock, User as UserIcon, Music, Eye, X, Heart } from 'lucide-react';
import { NoteEntry } from './Guestbook';
import NoteCanvas from './guestbook/NoteCanvas';

const ADMIN_EMAIL = "littlephuong2008@gmail.com";

const EFFECTS = [
  { id: 'heart', icon: '❤️' },
  { id: 'star', icon: '⭐' },
  { id: 'sparkles', icon: '✨' },
  { id: 'bubble', icon: '🫧' },
  { id: 'flower', icon: '🌸' },
  { id: 'butterfly', icon: '🦋' }
];

export default function Admin() {
  const [user, setUser] = useState<User | null>(null);
  const [notes, setNotes] = useState<NoteEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedNote, setSelectedNote] = useState<NoteEntry | null>(null);
  
  const [envelopeOpened, setEnvelopeOpened] = useState(false);
  const [glitterVisible, setGlitterVisible] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (currentUser && currentUser.email === ADMIN_EMAIL) {
        // Fetch notes real-time
        const notesRef = ref(rtdb, 'notes');
        const notesUnsubscribe = onValue(notesRef, (snapshot) => {
          const data = snapshot.val();
          if (data) {
            const list = Object.keys(data).map(key => ({
              ...data[key],
              id: key
            })).reverse();
            setNotes(list);
          } else {
            setNotes([]);
          }
          setLoading(false);
        });
        return () => notesUnsubscribe();
      } else {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const handleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error("Login error:", error);
    }
  };

  const handleLogout = () => {
    signOut(auth);
  };

  const getEmbedUrl = (url: string) => {
    if (!url) return '';
    if (url.includes('youtube.com') || url.includes('youtu.be')) {
      const id = url.includes('v=') ? url.split('v=')[1]?.split('&')[0] : url.split('/').pop();
      return `https://www.youtube.com/embed/${id}?autoplay=1&loop=1&playlist=${id}`;
    }
    if (url.includes('spotify.com')) {
      const parts = url.split('/');
      const id = parts.pop();
      const type = parts.pop();
      return `https://open.spotify.com/embed/${type}/${id}?utm_source=generator&autoplay=1`;
    }
    return '';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-luxury-rose flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-cream border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user || user.email !== ADMIN_EMAIL) {
    return (
      <div className="min-h-screen bg-luxury-rose flex items-center justify-center p-6 text-center">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white/10 backdrop-blur-xl p-12 rounded-[3rem] border border-white/20 shadow-2xl max-w-md w-full"
        >
          <div className="w-20 h-20 bg-sang-pink/20 rounded-full flex items-center justify-center mx-auto mb-8 text-sang-pink">
            <LogIn size={40} />
          </div>
          <h2 className="text-3xl font-serif text-cream mb-4">Khu vực dành cho Admin</h2>
          <p className="text-cream/60 mb-8 font-sans">Vui lòng đăng nhập bằng đúng tài khoản Gmail của bạn để xem lưu bút.</p>
          <button 
            onClick={handleLogin}
            className="w-full py-4 bg-cream text-luxury-rose font-bold uppercase tracking-widest rounded-2xl shadow-xl hover:scale-105 transition-transform flex items-center justify-center gap-3"
          >
            Đăng nhập với Google
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-luxury-rose pt-24 pb-40 px-6">
      <div className="max-w-7xl mx-auto">
        <header className="flex flex-col md:flex-row justify-between items-center mb-16 gap-6">
          <div>
            <h1 className="text-5xl font-serif text-cream italic mb-2">Hộp Thư Của Bạn</h1>
            <p className="text-cream/60 font-handwriting text-2xl">Đã nhận được {notes.length} bức thư ngọt ngào</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="bg-white/10 px-4 py-2 rounded-full border border-white/10 flex items-center gap-2">
              <img src={user.photoURL || ''} className="w-8 h-8 rounded-full shadow-md" />
              <span className="text-xs text-cream/80 font-medium">{user.displayName}</span>
            </div>
            <button onClick={handleLogout} className="p-3 bg-white/10 text-cream rounded-full border border-white/10 hover:bg-red-500/20 transition-colors">
              <LogOut size={18} />
            </button>
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {notes.map((note) => (
            <motion.div 
              key={note.id}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="bg-white/5 backdrop-blur-md rounded-[2.5rem] p-6 border border-white/10 shadow-2xl flex flex-col gap-6 group hover:bg-white/10 transition-all cursor-pointer"
              onClick={() => {
                setSelectedNote(note);
                setEnvelopeOpened(false);
                setGlitterVisible(false);
              }}
            >
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-sang-pink/20 rounded-full flex items-center justify-center text-sang-pink">
                    <UserIcon size={18} />
                  </div>
                  <div>
                    <h3 className="text-cream font-bold text-lg">{note.name}</h3>
                    <div className="flex items-center gap-2 text-[10px] text-cream/40 uppercase tracking-widest">
                       <Clock size={10} />
                       {note.timestamp}
                    </div>
                  </div>
                </div>
                <div className="text-sang-pink group-hover:scale-125 transition-transform flex items-center gap-2">
                   <div 
                     className="w-6 h-6 rounded-full border border-white/20 flex items-center justify-center text-[10px]"
                     style={{ backgroundColor: note.envelopeColor }}
                   >
                     💌
                   </div>
                   <Eye size={20} />
                </div>
              </div>

              {/* Still keeping canvas preview for admin overview, but refined */}
              <div className="w-full aspect-[4/5] bg-white rounded-xl shadow-inner relative overflow-hidden pointer-events-none scale-[0.98] group-hover:scale-100 transition-transform">
                <NoteCanvas draft={note} isPreview={false} />
                <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                   <span className="text-white text-[10px] uppercase font-bold tracking-widest bg-luxury-rose/80 px-4 py-2 rounded-full">Bấm để mở bao thư</span>
                </div>
              </div>

              <div className="flex gap-4 items-center">
                <div className="flex-1 bg-white/5 p-3 rounded-2xl flex items-center gap-3 overflow-hidden">
                  <Music size={16} className="text-sang-pink flex-shrink-0" />
                  <span className="text-[10px] text-cream/40 truncate font-mono">{note.musicUrl || 'Không có nhạc kỉ niệm'}</span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {selectedNote && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
               initial={{ opacity: 0 }}
               animate={{ opacity: 1 }}
               exit={{ opacity: 0 }}
               onClick={() => setSelectedNote(null)}
               className="absolute inset-0 bg-luxury-rose/95 backdrop-blur-xl"
            />
            
            <div className="relative w-full max-w-5xl flex flex-col items-center justify-center overflow-hidden">
              <button 
                onClick={() => setSelectedNote(null)}
                className="absolute top-0 right-0 md:-right-12 md:-top-12 z-[110] p-4 bg-white/10 text-cream rounded-full hover:bg-white/20 transition-all border border-white/20"
              >
                <X size={28} />
              </button>

              <AnimatePresence mode="wait">
                {!envelopeOpened ? (
                  <motion.div 
                    key="envelope"
                    initial={{ scale: 0.8, opacity: 0, rotate: -5 }}
                    animate={{ scale: 1, opacity: 1, rotate: 1 }}
                    exit={{ scale: 1.2, opacity: 0, y: -200, rotate: 5 }}
                    className="relative z-50 transition-all"
                    onClick={() => {
                      setGlitterVisible(true);
                      setTimeout(() => setEnvelopeOpened(true), 1200);
                    }}
                  >
                    <div 
                      className="w-[450px] sm:w-[500px] h-[320px] sm:h-[350px] rounded-xl shadow-2xl relative flex flex-col items-center justify-center cursor-pointer group"
                      style={{ backgroundColor: selectedNote.envelopeColor }}
                    >
                      {/* Flap */}
                      <div className="absolute top-0 inset-x-0 h-1/2 bg-white/10 origin-top group-hover:rotate-x-20 rounded-t-xl transition-transform" />
                      
                      <div className="text-luxury-rose font-handwriting text-2xl sm:text-3xl space-y-4 text-center px-12">
                          <p className="opacity-40 text-sm uppercase tracking-widest font-sans font-bold">To: Khánh Phương</p>
                          <p className="border-b border-luxury-rose/20 pb-2 italic">{selectedNote.envelopeMessage || 'Gửi lời thương yêu nhất'}</p>
                          <p className="opacity-40 text-sm uppercase tracking-widest font-sans font-bold">From: {selectedNote.name}</p>
                      </div>

                      {/* Stamp */}
                      <div className="absolute top-8 right-8 w-14 sm:w-16 h-18 sm:h-20 bg-white p-1 shadow-lg transform rotate-6">
                          {selectedNote.stampUrl ? (
                            <img src={selectedNote.stampUrl} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full bg-luxury-rose/10 flex items-center justify-center text-luxury-rose">
                                <Heart size={20} />
                            </div>
                          )}
                          <div className="absolute -top-1 -left-1 w-full h-full border border-dashed border-luxury-rose/30 pointer-events-none" />
                      </div>

                      {/* Effect Effect */}
                      {glitterVisible && (
                          <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-xl">
                            {[...Array(30)].map((_, i) => (
                                <motion.div
                                  key={i}
                                  initial={{ opacity: 0, scale: 0, top: '50%', left: '50%' }}
                                  animate={{ 
                                      opacity: [0, 1, 0], 
                                      scale: [1, 2, 1],
                                      top: `${Math.random() * 100}%`,
                                      left: `${Math.random() * 100}%`
                                  }}
                                  transition={{ duration: 2, delay: Math.random() * 0.5 }}
                                  className="absolute text-2xl"
                                >
                                  {EFFECTS.find(e => e.id === selectedNote.envelopeEffect)?.icon || '✨'}
                                </motion.div>
                            ))}
                          </div>
                      )}

                      <div className="absolute bottom-6 font-sans font-bold text-[10px] uppercase tracking-[0.4em] opacity-40 animate-bounce">Bấm để mở thư</div>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div 
                    key="content"
                    initial={{ opacity: 0, y: 100, scale: 0.9 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    className="relative z-10 w-full max-w-4xl flex flex-col items-center"
                  >
                    <div className="mb-8 text-center text-cream">
                      <h2 className="text-4xl font-serif mb-2 italic">Lưu bút từ {selectedNote.name}</h2>
                      <div className="flex items-center justify-center gap-4 text-cream/40 uppercase text-[10px] font-bold tracking-widest">
                        <span>{selectedNote.timestamp}</span>
                        <span>•</span>
                        <span>{selectedNote.musicUrl ? 'Có bài hát kèm theo' : 'Không có âm nhạc'}</span>
                      </div>
                    </div>

                    <div className="w-full max-w-[800px] aspect-[4/5] bg-white rounded-lg shadow-2xl relative border-8 border-white/5 overflow-hidden mx-auto transition-shadow hover:shadow-sang-pink/20">
                      <NoteCanvas draft={selectedNote} isPreview={false} />
                    </div>

                    {/* Admin Music Embed */}
                    {selectedNote.musicUrl && (
                      <div className="mt-8 w-full max-w-[500px]">
                        <iframe 
                          width="100%" 
                          height="80" 
                          src={getEmbedUrl(selectedNote.musicUrl)} 
                          className="rounded-2xl border border-white/10"
                          allow="autoplay"
                        />
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
