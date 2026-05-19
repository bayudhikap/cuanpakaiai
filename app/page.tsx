"use client";
javascript
    import { db } from './firebase';
    import { useEffect } from 'react';
    import { collection, getDocs } from "firebase/firestore";
import React, { useState } from 'react';
import { 
  Play, MousePointerClick, CheckCircle, Video, List, CreditCard, 
  Phone, LogOut, Settings, Plus, Trash, Star, Sparkles, X, Mail, Search, ArrowLeft
} from 'lucide-react';

// --- TYPESCRIPT INTERFACES ---
interface ContactType { wa: string; email: string; phone: string; }
interface CategoryType { id: number; name: string; }
interface VideoType { id: number; title: string; desc: string; ytUrl: string; toolName: string; toolUrl: string; categoryId: number; }
interface PremiumClassType { id: number; title: string; normalPrice: number; discountPrice: number; isDiscountActive: boolean; link: string; }

// Interface khusus untuk mengunci tipe data props agar Vercel tidak error
interface UserViewProps {
  setView: (view: string) => void;
  contacts: ContactType;
  categories: CategoryType[];
  videos: VideoType[];
  premiumClasses: PremiumClassType[];
}

// --- STYLES UNTUK ANIMASI KUSTOM ---
const customStyles = `
  @keyframes stepGlow {
    0%, 100% { opacity: 0.4; transform: scale(1); }
    50% { opacity: 1; transform: scale(1.1); box-shadow: 0 0 20px #38BDF8; }
  }
  .step-1 { animation: stepGlow 3s infinite 0s; }
  .step-2 { animation: stepGlow 3s infinite 1s; }
  .step-3 { animation: stepGlow 3s infinite 2s; }

  @keyframes scrollMarquee {
    0% { transform: translateX(0); }
    100% { transform: translateX(-50%); }
  }
  .animate-scroll {
    display: flex;
    width: max-content;
    animation: scrollMarquee 20s linear infinite;
  }
  .animate-scroll:hover {
    animation-play-state: paused;
  }
  
  ::-webkit-scrollbar { width: 8px; }
  ::-webkit-scrollbar-track { background: #F8FAFC; }
  ::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 4px; }
  ::-webkit-scrollbar-thumb:hover { background: #94a3b8; }
`;

// --- UTILITY FUNCTIONS ---
const getYoutubeId = (url: string): string | null => {
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url.match(regExp);
  return (match && match[2].length === 11) ? match[2] : null;
};

const getYoutubeThumbnail = (url: string): string => {
  const id = getYoutubeId(url);
  return id ? `https://img.youtube.com/vi/${id}/maxresdefault.jpg` : 'https://via.placeholder.com/640x360?text=Invalid+Video';
};

const formatRupiah = (number: number): string => {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(number);
};

// --- DATA AWAL (MOCK DATABASE) ---
const initialContacts: ContactType = {
  wa: '+6281234567890',
  email: 'halo@cuanpakaiai.com',
  phone: '021-9876543'
};

const initialCategories: CategoryType[] = [
  { id: 1, name: 'Video Generator' },
  { id: 2, name: 'Image Generator' },
  { id: 3, name: 'Copywriting AI' }
];

const initialVideos: VideoType[] = [
  { id: 1, title: 'Cara Membuat Video Cinematic', desc: 'Tutorial menggunakan Runway Gen-2 untuk hasil profesional', ytUrl: 'https://www.youtube.com/watch?v=1La4QzGeaaQ', toolName: 'Runway ML', toolUrl: 'https://runwayml.com', categoryId: 1 },
  { id: 2, title: 'Desain Logo Pake Midjourney', desc: 'Prompt rahasia untuk logo perusahaan', ytUrl: 'https://www.youtube.com/watch?v=vVjZ_J70rAE', toolName: 'Midjourney', toolUrl: 'https://midjourney.com', categoryId: 2 }
];

const initialPremium: PremiumClassType[] = [
  { id: 1, title: 'Masterclass AI Video Editing', normalPrice: 500000, discountPrice: 150000, isDiscountActive: true, link: 'https://wa.me/6281234567890' },
  { id: 2, title: 'Prompt Engineering Pro', normalPrice: 300000, discountPrice: 0, isDiscountActive: false, link: 'https://wa.me/6281234567890' }
];

// ============================================================================
// MAIN APP COMPONENT
// ============================================================================
export default function App() {
  useEffect(() => {
      const cekKoneksi = async () => {
        try {
          // Kita coba ambil data dari koleksi bernama 'test'
          const querySnapshot = await getDocs(collection(db, "test"));
          console.log("Firebase sukses terhubung!");
        } catch (error) {
          console.error("Firebase gagal terhubung:", error);
        }
      };
      cekKoneksi();
    }, []);
  const [view, setView] = useState<string>('home'); 
  const [contacts, setContacts] = useState<ContactType>(initialContacts);
  const [categories, setCategories] = useState<CategoryType[]>(initialCategories);
  const [videos, setVideos] = useState<VideoType[]>(initialVideos);
  const [premiumClasses, setPremiumClasses] = useState<PremiumClassType[]>(initialPremium);

  return (
    <div className="font-sans bg-[#F8FAFC] text-[#0F172A] min-h-screen">
      <style>{customStyles}</style>
      
      {view === 'home' && (
        <UserView 
          setView={setView} 
          contacts={contacts} 
          categories={categories} 
          videos={videos} 
          premiumClasses={premiumClasses} 
        />
      )}
      {view === 'adminLogin' && (
        <AdminLogin setView={setView} />
      )}
      {view === 'adminDashboard' && (
        <AdminDashboard 
          setView={setView}
          contacts={contacts} setContacts={setContacts}
          categories={categories} setCategories={setCategories}
          videos={videos} setVideos={setVideos}
          premiumClasses={premiumClasses} setPremiumClasses={setPremiumClasses}
        />
      )}
    </div>
  );
}

// ============================================================================
// 1. USER VIEW (HALAMAN UTAMA)
// ============================================================================
function UserView({ setView, contacts, categories, videos, premiumClasses }: UserViewProps) {
  const [activeCategory, setActiveCategory] = useState<string>('Semua');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeVideo, setActiveVideo] = useState<VideoType | null>(null);

  const filteredVideos = videos.filter((video: VideoType) => {
    const categoryMatch = activeCategory === 'Semua' || 
      (categories.find(c => c.id === video.categoryId)?.name === activeCategory);
    
    const searchLower = searchQuery.toLowerCase();
    const searchMatch = 
      video.title.toLowerCase().includes(searchLower) ||
      video.desc.toLowerCase().includes(searchLower) ||
      (video.toolName && video.toolName.toLowerCase().includes(searchLower));

    return categoryMatch && searchMatch;
  });

  const handlePlayVideo = (video: VideoType) => {
    setActiveVideo(video);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCloseVideo = () => {
    setActiveVideo(null);
  };

  return (
    <div className="flex flex-col min-h-screen">
      {/* Navbar Rata Kanan */}
      <nav className="sticky top-0 z-50 bg-white shadow-sm px-6 py-4 flex justify-between items-center">
        <div className="text-2xl font-bold text-[#2563EB] flex items-center gap-2">
          <Sparkles className="text-[#38BDF8]" /> CuanPakaiAI
        </div>
        <div className="flex items-center gap-6">
          <div className="hidden md:flex gap-6 font-medium text-gray-600">
            <button onClick={() => { setActiveVideo(null); window.location.href='#belajar'; }} className="hover:text-[#2563EB] transition cursor-pointer">Materi Video</button>
            <a href="#premium" className="hover:text-[#2563EB] transition">Kelas Premium</a>
          </div>
          <button 
            onClick={() => setView('adminLogin')}
            className="bg-[#2563EB] hover:bg-[#1E40AF] text-white px-5 py-2 rounded-full font-medium transition shadow-md hover:shadow-lg"
          >
            Masuk Admin
          </button>
        </div>
      </nav>

      {/* Tampilan Player Khusus Jika Sedang Memutar Video */}
      {activeVideo ? (
        <section className="bg-gray-900 min-h-screen pt-8 pb-20 px-4 md:px-8 flex-grow">
          <div className="max-w-5xl mx-auto">
            <button 
              onClick={handleCloseVideo}
              className="flex items-center gap-2 text-gray-400 hover:text-white transition mb-6 font-medium"
            >
              <ArrowLeft size={20} /> Kembali ke Daftar Video
            </button>
            
            <div className="bg-black rounded-2xl overflow-hidden shadow-2xl aspect-video relative mb-8 border border-gray-800">
              {getYoutubeId(activeVideo.ytUrl) ? (
                <iframe 
                  className="absolute top-0 left-0 w-full h-full"
                  src={`https://www.youtube.com/embed/${getYoutubeId(activeVideo.ytUrl)}?autoplay=1&rel=0`} 
                  title={activeVideo.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                ></iframe>
              ) : (
                <div className="absolute inset-0 flex items-center justify-center text-red-500 font-bold">URL Video Tidak Valid</div>
              )}
            </div>

            <div className="bg-white rounded-3xl p-8 shadow-xl">
              <div className="inline-block bg-blue-100 text-[#2563EB] px-4 py-1 rounded-full text-sm font-bold uppercase tracking-wider mb-4">
                {categories.find(c => c.id === activeVideo.categoryId)?.name || 'Uncategorized'}
              </div>
              <h1 className="text-3xl md:text-4xl font-extrabold text-[#0F172A] mb-4">{activeVideo.title}</h1>
              <p className="text-gray-600 text-lg mb-8 leading-relaxed">{activeVideo.desc}</p>
              
              <div className="bg-[#F8FAFC] border border-gray-200 rounded-2xl p-6 flex flex-col md:flex-row items-center justify-between gap-6">
                <div>
                  <h3 className="text-gray-500 font-medium text-sm mb-1">Tools yang Digunakan:</h3>
                  <div className="text-2xl font-bold text-[#0F172A] flex items-center gap-2">
                    <Settings className="text-[#38BDF8]" /> {activeVideo.toolName || 'Tidak ada spesifikasi'}
                  </div>
                </div>
                {activeVideo.toolUrl && (
                  <a 
                    href={activeVideo.toolUrl} 
                    target="_blank" 
                    rel="noreferrer"
                    className="bg-[#2563EB] hover:bg-[#1E40AF] text-white px-8 py-4 rounded-xl font-bold transition shadow-lg flex items-center gap-2 w-full md:w-auto justify-center text-lg"
                  >
                    Akses Tools Sekarang <MousePointerClick size={20} />
                  </a>
                )}
              </div>
            </div>
          </div>
        </section>
      ) : (
        <>
          {/* Hero Section */}
          <section className="px-6 py-20 bg-gradient-to-br from-white to-[#F8FAFC] flex flex-col md:flex-row items-center justify-between max-w-7xl mx-auto gap-12">
            <div className="md:w-1/2 space-y-6">
              <h1 className="text-4xl md:text-6xl font-extrabold leading-tight text-[#0F172A]">
                Bongkar Rahasia <span className="text-[#2563EB]">Cuan</span> Menggunakan AI Generator
              </h1>
              <p className="text-lg text-gray-600 leading-relaxed">
                Pelajari cara memanfaatkan berbagai tools AI untuk meningkatkan produktivitas dan membuka peluang pendapatan baru. Coba <span className="font-bold text-[#2563EB]">GRATIS</span> saat admin LIVE & <span className="font-bold text-[#2563EB]">UNLIMITED GENERATE</span> untuk Kelas Premium!
              </p>
              <div className="pt-4">
                <a href="#belajar" className="bg-[#2563EB] hover:bg-[#1E40AF] text-white px-8 py-3 rounded-full font-bold text-lg transition shadow-xl hover:shadow-2xl shadow-blue-500/30 inline-block">
                  Mulai Belajar Sekarang
                </a>
              </div>
            </div>

            <div className="md:w-1/2 w-full flex justify-center">
              <div className="relative bg-white p-8 rounded-3xl shadow-2xl border border-gray-100 flex flex-col items-center gap-8 w-full max-w-md">
                <div className="absolute -top-4 -left-4 bg-[#38BDF8] text-white px-4 py-1 rounded-full text-sm font-bold shadow-lg">Alur Belajar</div>
                <div className="flex justify-between w-full relative">
                  <div className="absolute top-1/2 left-0 w-full h-1 bg-gray-100 -z-10 -translate-y-1/2"></div>
                  
                  <div className="flex flex-col items-center gap-3">
                    <div className="step-1 w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center border-2 border-[#2563EB]">
                      <Video className="text-[#2563EB]" size={28} />
                    </div>
                    <span className="text-sm font-semibold">Tonton</span>
                  </div>
                  
                  <div className="flex flex-col items-center gap-3">
                    <div className="step-2 w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center border-2 border-[#2563EB]">
                      <MousePointerClick className="text-[#2563EB]" size={28} />
                    </div>
                    <span className="text-sm font-semibold">Praktek</span>
                  </div>
                  
                  <div className="flex flex-col items-center gap-3">
                    <div className="step-3 w-16 h-16 rounded-full bg-green-100 flex items-center justify-center border-2 border-green-500">
                      <CheckCircle className="text-green-500" size={28} />
                    </div>
                    <span className="text-sm font-semibold">Selesai</span>
                  </div>
                </div>
                <div className="w-full bg-gray-50 rounded-xl p-4 border border-gray-100">
                  <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                </div>
              </div>
            </div>
          </section>

          {/* Video Workspace */}
          <section id="belajar" className="px-6 py-16 max-w-7xl mx-auto w-full flex-grow">
            <div className="text-center mb-10">
              <h2 className="text-3xl font-bold mb-6">Workspace Video Pembelajaran</h2>
              
              <div className="max-w-2xl mx-auto mb-8 relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Search className="text-gray-400" size={20} />
                </div>
                <input
                  type="text"
                  placeholder="Cari judul video, materi, atau nama AI tool..."
                  value={searchQuery}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
                  className="w-full pl-12 pr-10 py-4 rounded-2xl border border-gray-200 focus:border-[#2563EB] focus:ring-4 focus:ring-blue-100 outline-none transition shadow-sm text-gray-700 font-medium"
                />
                {searchQuery && (
                  <button onClick={() => setSearchQuery('')} className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-400 hover:text-red-500 transition">
                    <X size={20} />
                  </button>
                )}
              </div>

              <div className="flex flex-wrap justify-center gap-3">
                <button 
                  onClick={() => setActiveCategory('Semua')}
                  className={`px-5 py-2 rounded-full text-sm font-medium transition ${activeCategory === 'Semua' ? 'bg-[#1E40AF] text-white shadow-md' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'}`}
                >
                  Semua Kategori
                </button>
                {categories.map((cat: CategoryType) => (
                  <button 
                    key={cat.id}
                    onClick={() => setActiveCategory(cat.name)}
                    className={`px-5 py-2 rounded-full text-sm font-medium transition ${activeCategory === cat.name ? 'bg-[#1E40AF] text-white shadow-md' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'}`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredVideos.length === 0 ? (
                <div className="col-span-full text-center py-16 bg-white rounded-3xl border border-gray-100 shadow-sm">
                  <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Search className="text-gray-300" size={32} />
                  </div>
                  <h3 className="text-xl font-bold text-gray-700 mb-2">Video Tidak Ditemukan</h3>
                  <p className="text-gray-500">Coba ubah kata kunci pencarian atau ganti filter kategori.</p>
                </div>
              ) : (
                filteredVideos.map((video: VideoType) => (
                  <div 
                    key={video.id} 
                    className="bg-white rounded-2xl overflow-hidden shadow-lg border border-gray-100 hover:shadow-xl transition flex flex-col group cursor-pointer"
                    onClick={() => handlePlayVideo(video)}
                  >
                    <div className="relative w-full pt-[56.25%] bg-gray-200 overflow-hidden">
                      <img 
                        src={getYoutubeThumbnail(video.ytUrl)} 
                        alt={video.title}
                        className="absolute top-0 left-0 w-full h-full object-cover group-hover:scale-105 transition duration-500"
                      />
                      <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition flex items-center justify-center">
                        <div className="w-16 h-16 bg-white/90 rounded-full flex items-center justify-center shadow-[0_0_20px_rgba(37,99,235,0.5)] group-hover:scale-110 transition">
                          <Play className="text-[#2563EB] ml-1" size={32} fill="currentColor" />
                        </div>
                      </div>
                    </div>
                    
                    <div className="p-6 flex flex-col flex-grow">
                      <div className="text-xs font-bold text-[#2563EB] uppercase tracking-wider mb-2">
                        {categories.find(c => c.id === video.categoryId)?.name || 'Uncategorized'}
                      </div>
                      <h3 className="text-xl font-bold mb-2 leading-tight group-hover:text-[#2563EB] transition-colors">{video.title}</h3>
                      <p className="text-gray-600 text-sm flex-grow line-clamp-2">{video.desc}</p>
                      
                      <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-between text-sm font-medium text-gray-500 group-hover:text-[#2563EB] transition">
                        <span className="flex items-center gap-1"><Settings size={16} /> {video.toolName || 'AI Tools'}</span>
                        <span className="text-[#2563EB]">Tonton Materi &rarr;</span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>

          {/* Kelas Premium */}
          <section id="premium" className="bg-[#1E40AF] text-white py-20 px-6">
            <div className="max-w-7xl mx-auto">
              <div className="text-center mb-12">
                <h2 className="text-3xl md:text-4xl font-bold mb-4 flex items-center justify-center gap-3">
                  <Star className="text-yellow-400 fill-yellow-400" /> Kelas Premium <Star className="text-yellow-400 fill-yellow-400" />
                </h2>
                <p className="text-blue-100 max-w-2xl mx-auto">Tingkatkan skill Anda ke level profesional dengan panduan mendalam dan eksklusif kami.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {premiumClasses.map((cls: PremiumClassType) => (
                  <div key={cls.id} className="bg-white text-[#0F172A] rounded-2xl p-8 relative shadow-2xl flex flex-col">
                    <div className="absolute top-0 right-0 bg-yellow-400 text-yellow-900 text-xs font-bold px-3 py-1 rounded-bl-lg rounded-tr-2xl uppercase tracking-wider">
                      Premium
                    </div>
                    <h3 className="text-xl font-bold mb-4 pr-10">{cls.title}</h3>
                    
                    <div className="mb-6 flex-grow">
                      {cls.isDiscountActive ? (
                        <div>
                          <div className="text-gray-400 line-through text-sm">{formatRupiah(cls.normalPrice)}</div>
                          <div className="text-3xl font-extrabold text-[#2563EB] flex items-center gap-2">
                            {formatRupiah(cls.discountPrice)}
                            <span className="bg-green-100 text-green-700 text-xs px-2 py-1 rounded-md">Promo!</span>
                          </div>
                        </div>
                      ) : (
                        <div className="text-3xl font-extrabold text-[#0F172A]">
                          {formatRupiah(cls.normalPrice)}
                        </div>
                      )}
                    </div>

                    <a 
                      href={cls.link} 
                      target="_blank" 
                      rel="noreferrer"
                      className="w-full bg-[#2563EB] hover:bg-[#1E40AF] text-white text-center py-3 rounded-xl font-bold shadow-md hover:shadow-lg transition"
                    >
                      Beli Sekarang
                    </a>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </>
      )}

      {/* Footer Utama */}
      <footer className="bg-[#0F172A] pt-12 flex flex-col mt-auto">
        <h3 className="text-center text-gray-400 font-medium mb-8">Mendukung Prompt untuk Berbagai AI Generator:</h3>
        
        <div className="w-full overflow-hidden relative mb-8">
          <div className="absolute top-0 left-0 w-24 h-full bg-gradient-to-r from-[#0F172A] to-transparent z-10"></div>
          <div className="absolute top-0 right-0 w-24 h-full bg-gradient-to-l from-[#0F172A] to-transparent z-10"></div>
          
          <div className="animate-scroll">
            {[1, 2].map((group) => (
              <div key={group} className="flex items-center space-x-12 px-6">
                {['Seedance', 'Kling AI', 'Hailuo', 'Veo', 'Sora', 'Nano Banana', 'Runway', 'Pika', 'Luma AI'].map((tool, idx) => (
                  <div 
                    key={idx} 
                    className="flex items-center justify-center bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl px-8 py-4 text-xl font-bold text-white transition-all duration-300 filter grayscale opacity-60 hover:grayscale-0 hover:opacity-100 hover:scale-110 cursor-default"
                  >
                    {tool}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>

        <div className="bg-[#1E40AF] w-full py-6 px-6 mt-auto border-t border-blue-800">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-white">
            <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-8">
              <a href={`https://wa.me/${contacts.wa.replace(/[^0-9]/g, '')}`} className="flex items-center gap-2 hover:text-[#38BDF8] transition cursor-pointer">
                <Phone size={18} className="text-[#38BDF8]" /> 
                <span className="font-medium">{contacts.phone} / {contacts.wa}</span>
              </a>
              <a href={`mailto:${contacts.email}`} className="flex items-center gap-2 hover:text-[#38BDF8] transition cursor-pointer">
                <Mail size={18} className="text-[#38BDF8]" /> 
                <span className="font-medium">{contacts.email}</span>
              </a>
            </div>
            <div className="text-blue-200 text-center md:text-right flex flex-col items-center md:items-end gap-1">
              <span className="font-medium">Siap belajar menghasilkan cuan dengan AI?</span>
              <span className="text-xs">&copy; {new Date().getFullYear()} CuanPakaiAI. All rights reserved.</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

// ============================================================================
// 2. ADMIN LOGIN VIEW
// ============================================================================
interface AdminLoginProps { setView: (view: string) => void; }
function AdminLogin({ setView }: AdminLoginProps) {
  const [username, setUsername] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [error, setError] = useState<string>('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (username === 'bayudhikap' && password === '123') { setView('adminDashboard'); } 
    else { setError('Username atau Password salah!'); }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] px-4">
      <div className="bg-white p-8 rounded-2xl shadow-xl border border-gray-100 w-full max-w-md">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4"><div className="bg-blue-100 p-3 rounded-full text-[#2563EB]"><Settings size={32} /></div></div>
          <h2 className="text-2xl font-bold text-[#0F172A]">Login Admin</h2>
        </div>
        {error && <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm mb-4 border border-red-200 text-center">{error}</div>}
        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Username</label>
            <input 
              type="text" 
              value={username} 
              onChange={(e) => setUsername(e.target.value)} 
              className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#2563EB] outline-none transition" 
              placeholder="username" 
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <input 
              type="password" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#2563EB] outline-none transition" 
              placeholder="password" 
            />
          </div>
          <button type="submit" className="w-full bg-[#2563EB] hover:bg-[#1E40AF] text-white py-3 rounded-lg font-bold transition">Masuk</button>
        </form>
        <button onClick={() => setView('home')} className="w-full text-center mt-6 text-sm text-gray-500 hover:text-[#2563EB]">&larr; Kembali</button>
      </div>
    </div>
  );
}

// ============================================================================
// 3. ADMIN DASHBOARD VIEW
// ============================================================================
interface AdminDashboardProps {
  setView: (view: string) => void;
  contacts: ContactType;
  setContacts: (c: ContactType) => void;
  categories: CategoryType[];
  setCategories: (c: CategoryType[]) => void;
  videos: VideoType[];
  setVideos: (v: VideoType[]) => void;
  premiumClasses: PremiumClassType[];
  setPremiumClasses: (p: PremiumClassType[]) => void;
}

function AdminDashboard({ setView, contacts, setContacts, categories, setCategories, videos, setVideos, premiumClasses, setPremiumClasses }: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<string>('videos');
  const tabs = [
    { id: 'videos', label: 'Manajemen Video', icon: Video },
    { id: 'categories', label: 'Kategori', icon: List },
    { id: 'premium', label: 'Kelas Premium', icon: CreditCard },
    { id: 'contacts', label: 'Info Kontak', icon: Phone },
  ];

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-gray-100">
      <aside className="w-full md:w-64 bg-white border-r shadow-sm flex flex-col">
        <div className="p-6 border-b font-bold text-[#2563EB] flex items-center gap-2"><Settings size={20} /> Admin Panel</div>
        <div className="p-4 flex-grow space-y-2">
          {tabs.map(tab => {
            const Icon = tab.icon;
            return (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium ${activeTab === tab.id ? 'bg-[#2563EB] text-white shadow-md' : 'text-gray-600 hover:bg-gray-50'}`}>
                <Icon size={18} /> {tab.label}
              </button>
            );
          })}
        </div>
        <div className="p-4 border-t"><button onClick={() => setView('home')} className="w-full flex items-center gap-3 px-4 py-3 text-red-600 hover:bg-red-50 rounded-xl font-medium"><LogOut size={18} /> Keluar</button></div>
      </aside>
      <main className="flex-grow p-6 md:p-10 overflow-y-auto max-h-screen">
        <div className="max-w-5xl mx-auto">
          {activeTab === 'videos' && <CrudVideos videos={videos} setVideos={setVideos} categories={categories} />}
          {activeTab === 'categories' && <CrudCategories categories={categories} setCategories={setCategories} />}
          {activeTab === 'premium' && <CrudPremium premiumClasses={premiumClasses} setPremiumClasses={setPremiumClasses} />}
          {activeTab === 'contacts' && <CrudContacts contacts={contacts} setContacts={setContacts} />}
        </div>
      </main>
    </div>
  );
}

// --- SUB-COMPONENTS CRUD PANEL ---
interface CrudVideosProps { videos: VideoType[]; setVideos: (v: VideoType[]) => void; categories: CategoryType[]; }
function CrudVideos({ videos, setVideos, categories }: CrudVideosProps) {
  const [isAdding, setIsAdding] = useState<boolean>(false);
  const [formData, setFormData] = useState({ title: '', desc: '', ytUrl: '', toolName: '', toolUrl: '', categoryId: '' });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.ytUrl) return alert('Wajib diisi!');
    setVideos([...videos, { ...formData, id: Date.now(), categoryId: parseInt(formData.categoryId) || (categories[0]?.id || 0) }]);
    setIsAdding(false);
    setFormData({ title: '', desc: '', ytUrl: '', toolName: '', toolUrl: '', categoryId: '' });
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold">Manajemen Video Pembelajaran</h2>
        <button onClick={() => setIsAdding(!isAdding)} className="bg-[#2563EB] hover:bg-[#1E40AF] transition text-white px-4 py-2 rounded-lg flex items-center gap-2">
          {isAdding ? <X size={16} /> : <Plus size={16} />} {isAdding ? 'Batal' : 'Tambah'}
        </button>
      </div>

      {isAdding && (
        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl border border-gray-200 mb-8 grid grid-cols-1 md:grid-cols-2 gap-5 shadow-sm">
          <div className="md:col-span-2">
            <label className="block text-sm font-semibold mb-2 text-gray-700">Judul Video</label>
            <input type="text" name="title" value={formData.title} onChange={handleChange} className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2563EB] outline-none" required />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-semibold mb-2 text-gray-700">Deskripsi Singkat</label>
            <textarea name="desc" value={formData.desc} onChange={handleChange} className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2563EB] outline-none" rows={3} required></textarea>
          </div>
          <div>
            <label className="block text-sm font-semibold mb-2 text-gray-700">Kategori</label>
            <select name="categoryId" value={formData.categoryId} onChange={handleChange} className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2563EB] outline-none">
              {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold mb-2 text-gray-700">URL YouTube</label>
            <input type="url" name="ytUrl" value={formData.ytUrl} onChange={handleChange} placeholder="https://youtube.com/watch?v=..." className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2563EB] outline-none" required />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-2 text-gray-700">Nama Tool AI (Opsional)</label>
            <input type="text" name="toolName" value={formData.toolName} onChange={handleChange} className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2563EB] outline-none" />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-2 text-gray-700">URL Tool (Opsional)</label>
            <input type="url" name="toolUrl" value={formData.toolUrl} onChange={handleChange} className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2563EB] outline-none" />
          </div>
          <div className="md:col-span-2 mt-2">
            <button type="submit" className="bg-[#16a34a] hover:bg-[#15803d] transition text-white px-6 py-3 rounded-lg font-bold shadow-sm">Simpan Video</button>
          </div>
        </form>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-gray-200">
              <th className="p-4 font-semibold text-gray-600 text-sm">Video</th>
              <th className="p-4 font-semibold text-gray-600 text-sm">Kategori</th>
              <th className="p-4 font-semibold text-gray-600 text-sm">Tool AI</th>
              <th className="p-4 font-semibold text-gray-600 text-sm w-24">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {videos.map((v: VideoType) => (
              <tr key={v.id} className="border-b border-gray-100 hover:bg-gray-50 transition">
                <td className="p-4">
                  <div className="font-semibold text-[#0F172A]">{v.title}</div>
                  <div className="text-xs text-[#2563EB] w-48 md:w-auto truncate mt-1 hover:underline cursor-pointer">{v.ytUrl}</div>
                </td>
                <td className="p-4 text-sm text-gray-700">{categories.find(c => c.id === v.categoryId)?.name}</td>
                <td className="p-4 text-sm text-gray-700">{v.toolName || '-'}</td>
                <td className="p-4">
                  <button onClick={() => setVideos(videos.filter(item => item.id !== v.id))} className="text-red-500 hover:text-red-700 transition">
                    <Trash size={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

interface CrudCategoriesProps { categories: CategoryType[]; setCategories: (c: CategoryType[]) => void; }
function CrudCategories({ categories, setCategories }: CrudCategoriesProps) {
  const [name, setName] = useState<string>('');
  const handleAdd = (e: React.FormEvent) => { e.preventDefault(); if(name) { setCategories([...categories, { id: Date.now(), name }]); setName(''); } };
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 max-w-2xl">
      <h2 className="text-xl font-bold mb-6">Kategori</h2>
      <form onSubmit={handleAdd} className="flex gap-2 mb-6"><input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Nama..." className="flex-grow p-2 border rounded-lg focus:ring-2 focus:ring-[#2563EB] outline-none" required /><button type="submit" className="bg-[#2563EB] text-white px-4 py-2 rounded-lg">Tambah</button></form>
      <ul className="space-y-2">{categories.map((c: CategoryType) => (<li key={c.id} className="flex justify-between p-3 border rounded-lg"><span>{c.name}</span><button onClick={() => setCategories(categories.filter(item => item.id !== c.id))} className="text-red-500"><Trash size={16} /></button></li>))}</ul>
    </div>
  );
}

interface CrudPremiumProps { premiumClasses: PremiumClassType[]; setPremiumClasses: (p: PremiumClassType[]) => void; }
function CrudPremium({ premiumClasses, setPremiumClasses }: CrudPremiumProps) {
  const [isAdding, setIsAdding] = useState<boolean>(false);
  const [formData, setFormData] = useState({ title: '', normalPrice: '', discountPrice: '', isDiscountActive: false, link: '' });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPremiumClasses([...premiumClasses, { id: Date.now(), title: formData.title, normalPrice: Number(formData.normalPrice), discountPrice: Number(formData.discountPrice) || 0, isDiscountActive: formData.isDiscountActive, link: formData.link }]);
    setIsAdding(false); setFormData({ title: '', normalPrice: '', discountPrice: '', isDiscountActive: false, link: '' });
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
      <div className="flex justify-between items-center mb-6"><h2 className="text-xl font-bold">Kelas Premium</h2><button onClick={() => setIsAdding(!isAdding)} className="bg-[#2563EB] text-white px-4 py-2 rounded-lg">Tambah</button></div>
      {isAdding && (
        <form onSubmit={handleSubmit} className="bg-gray-50 p-6 rounded-xl border mb-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2"><label className="block text-sm mb-1">Judul</label><input type="text" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="w-full p-2 border rounded focus:ring-2 focus:ring-[#2563EB] outline-none" required /></div>
          <div><label className="block text-sm mb-1">Harga Normal</label><input type="number" value={formData.normalPrice} onChange={e => setFormData({...formData, normalPrice: e.target.value})} className="w-full p-2 border rounded focus:ring-2 focus:ring-[#2563EB] outline-none" required /></div>
          <div><label className="block text-sm mb-1">Harga Diskon</label><input type="number" value={formData.discountPrice} onChange={e => setFormData({...formData, discountPrice: e.target.value})} className="w-full p-2 border rounded focus:ring-2 focus:ring-[#2563EB] outline-none" /></div>
          <div className="md:col-span-2 flex items-center gap-2"><input type="checkbox" checked={formData.isDiscountActive} onChange={e => setFormData({...formData, isDiscountActive: e.target.checked})} className="w-4 h-4" /><label>Aktifkan Diskon</label></div>
          <div className="md:col-span-2"><label className="block text-sm mb-1">Link Pembelian</label><input type="url" value={formData.link} onChange={e => setFormData({...formData, link: e.target.value})} className="w-full p-2 border rounded focus:ring-2 focus:ring-[#2563EB] outline-none" required /></div>
          <div className="md:col-span-2"><button type="submit" className="bg-[#16a34a] text-white px-6 py-2 rounded-lg">Simpan</button></div>
        </form>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {premiumClasses.map((cls: PremiumClassType) => (
          <div key={cls.id} className="border p-4 rounded-xl relative"><button onClick={() => setPremiumClasses(premiumClasses.filter(item => item.id !== cls.id))} className="absolute top-4 right-4 text-red-500"><Trash size={16} /></button><h3 className="font-bold">{cls.title}</h3><div className="mt-2 text-sm text-gray-500 line-through">{formatRupiah(cls.normalPrice)}</div>{cls.isDiscountActive && <div className="font-bold text-green-600">{formatRupiah(cls.discountPrice)}</div>}</div>
        ))}
      </div>
    </div>
  );
}

interface CrudContactsProps { contacts: ContactType; setContacts: (c: ContactType) => void; }
function CrudContacts({ contacts, setContacts }: CrudContactsProps) {
  const [formData, setFormData] = useState<ContactType>(contacts);
  const [saved, setSaved] = useState<boolean>(false);
  const handleSubmit = (e: React.FormEvent) => { e.preventDefault(); setContacts(formData); setSaved(true); setTimeout(() => setSaved(false), 3000); };
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 max-w-2xl">
      <h2 className="text-xl font-bold mb-6">Informasi Kontak</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div><label className="block text-sm mb-1">WhatsApp</label><input type="text" value={formData.wa} onChange={e => setFormData({...formData, wa: e.target.value})} className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-[#2563EB] outline-none" /></div>
        <div><label className="block text-sm mb-1">Email</label><input type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-[#2563EB] outline-none" /></div>
        <div><label className="block text-sm mb-1">Telepon</label><input type="text" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-[#2563EB] outline-none" /></div>
        <div className="pt-4 flex items-center gap-4"><button type="submit" className="bg-[#2563EB] text-white px-6 py-2 rounded-lg">Simpan</button>{saved && <span className="text-green-600 flex items-center gap-1"><CheckCircle size={16} /> Tersimpan!</span>}</div>
      </form>
    </div>
  );
}