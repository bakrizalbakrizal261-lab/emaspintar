
import React, { useState, useEffect } from 'react';
import { fetchGoldData } from './services/goldService';
import { GoldData, Action, Trend } from './types';
import { GoldChart } from './components/GoldChart';
import { StatCard } from './components/StatCard';
import { CommunitySection } from './components/CommunitySection';
import { IslamicQuote } from './components/IslamicQuote';
import { downloadWordReport, generateWAStatic } from './utils/reportGenerator';
import { 
  TrendingUp, 
  TrendingDown, 
  Minus, 
  AlertCircle, 
  RefreshCw, 
  ExternalLink,
  Target,
  Clock,
  ArrowUpRight,
  ArrowDownRight,
  LayoutDashboard,
  Users,
  Info,
  ShieldCheck,
  Download,
  FileText,
  Share2
} from 'lucide-react';

const App: React.FC = () => {
  const [data, setData] = useState<GoldData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'community'>('dashboard');
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);

  useEffect(() => {
    const handleBeforeInstallPrompt = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    return () => window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') setDeferredPrompt(null);
  };

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchGoldData();
      setData(result);
    } catch (err) {
      setError("Gagal memuat data harga emas. Silakan coba lagi.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0
    }).format(value);
  };

  const getActionColor = (action: Action) => {
    switch (action) {
      case Action.BUY: return 'bg-emerald-500 text-white';
      case Action.SELL: return 'bg-rose-500 text-white';
      case Action.HOLD: return 'bg-amber-500 text-white';
    }
  };

  const getActionIcon = (action: Action) => {
    switch (action) {
      case Action.BUY: return <ArrowDownRight className="w-6 h-6" />;
      case Action.SELL: return <ArrowUpRight className="w-6 h-6" />;
      case Action.HOLD: return <Clock className="w-6 h-6" />;
    }
  };

  const handleWAShare = () => {
    if (!data) return;
    const waUrl = `https://wa.me/?text=${generateWAStatic(data)}`;
    window.open(waUrl, '_blank');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-900 text-slate-100">
        <div className="relative">
          <div className="w-24 h-24 border-4 border-amber-500/20 border-t-amber-500 rounded-full animate-spin"></div>
          <RefreshCw className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 text-amber-500" />
        </div>
        <p className="mt-8 text-lg font-medium animate-pulse">Menganalisis Harga Emas Antam...</p>
        <p className="text-slate-400 text-sm mt-2">Menghubungi AI untuk rekomendasi terbaik</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-slate-900">
        <AlertCircle className="w-16 h-16 text-rose-500 mb-4" />
        <h2 className="text-2xl font-bold text-white mb-2">Terjadi Kesalahan</h2>
        <p className="text-slate-400 text-center mb-6">{error}</p>
        <button onClick={loadData} className="px-6 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-full transition-colors flex items-center gap-2">
          <RefreshCw className="w-4 h-4" /> Coba Lagi
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 pb-20">
      {/* Header */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
        <div className="flex items-center gap-6">
          <div className="flex flex-col">
            <h1 className="text-3xl font-bold text-white flex items-center gap-2 leading-tight">
              <span className="text-amber-500">Emas</span>Pintar
              <span className="bg-amber-500/10 text-amber-500 text-xs px-2 py-1 rounded-full uppercase tracking-widest font-bold border border-amber-500/20">AI Insight</span>
            </h1>
            <p className="text-amber-500/80 text-sm font-bold tracking-[0.3em] uppercase mb-1">By L.Husna</p>
            <p className="text-slate-400 text-xs flex items-center gap-1.5">
               Tracking Harga Antam via <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" /> Grounding AI
            </p>
          </div>
          
          <nav className="hidden lg:flex items-center bg-slate-800/50 p-1 rounded-xl border border-slate-700 ml-4">
            <button onClick={() => setActiveTab('dashboard')} className={`flex items-center gap-2 px-6 py-2 rounded-lg text-sm font-semibold transition-all ${activeTab === 'dashboard' ? 'bg-amber-500 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}>
              <LayoutDashboard className="w-4 h-4" /> Dashboard
            </button>
            <button onClick={() => setActiveTab('community')} className={`flex items-center gap-2 px-6 py-2 rounded-lg text-sm font-semibold transition-all ${activeTab === 'community' ? 'bg-amber-500 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}>
              <Users className="w-4 h-4" /> Komunitas
            </button>
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <button 
            onClick={() => downloadWordReport(data)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-all shadow-lg"
          >
            <FileText className="w-4 h-4" /> Laporan Word
          </button>
          
          {deferredPrompt && (
            <button onClick={handleInstallClick} className="hidden sm:flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all shadow-lg animate-bounce">
              <Download className="w-4 h-4" /> Install
            </button>
          )}
          
          <button onClick={loadData} className="p-3 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl transition-all">
            <RefreshCw className="w-5 h-5 text-amber-400" />
          </button>
        </div>
      </header>

      {/* Mobile Navigation */}
      <div className="flex lg:hidden mb-8 bg-slate-800/50 p-1 rounded-xl border border-slate-700">
        <button onClick={() => setActiveTab('dashboard')} className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg text-sm font-semibold transition-all ${activeTab === 'dashboard' ? 'bg-amber-500 text-white' : 'text-slate-400'}`}>
          <LayoutDashboard className="w-4 h-4" /> Dashboard
        </button>
        <button onClick={() => setActiveTab('community')} className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg text-sm font-semibold transition-all ${activeTab === 'community' ? 'bg-amber-500 text-white' : 'text-slate-400'}`}>
          <Users className="w-4 h-4" /> Komunitas
        </button>
      </div>

      {activeTab === 'dashboard' ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-in fade-in duration-500">
          <div className="lg:col-span-2 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <StatCard label="Harga Beli (Buy)" value={formatCurrency(data.current.buyPrice)} subValue={`${data.analysis.diffAmount > 0 ? '+' : ''}${formatCurrency(data.analysis.diffAmount)} (${data.analysis.diffPercentage}%)`} trend={data.analysis.diffAmount > 0 ? 'up' : 'down'} icon={<Target className="w-5 h-5" />} />
              <StatCard label="Harga Jual (Buyback)" value={formatCurrency(data.current.sellPrice)} subValue="Update Harian Antam" trend="neutral" icon={<ArrowUpRight className="w-5 h-5" />} />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
               <div className="bg-slate-800/50 border border-slate-700 p-6 rounded-2xl flex items-center gap-4">
                  <div className={`p-3 rounded-xl ${data.analysis.trend === Trend.UP ? 'bg-emerald-500/10 text-emerald-500' : data.analysis.trend === Trend.DOWN ? 'bg-rose-500/10 text-rose-500' : 'bg-slate-500/10 text-slate-400'}`}>
                    {data.analysis.trend === Trend.UP ? <TrendingUp /> : data.analysis.trend === Trend.DOWN ? <TrendingDown /> : <Minus />}
                  </div>
                  <div>
                    <div className="text-slate-400 text-sm font-medium">Tren Saat Ini</div>
                    <div className="text-xl font-bold text-white capitalize">{data.analysis.trend}</div>
                  </div>
               </div>
               <div className="bg-slate-800/50 border border-slate-700 p-6 rounded-2xl flex items-center gap-4">
                  <div className="p-3 rounded-xl bg-amber-500/10 text-amber-500"><Clock /></div>
                  <div>
                    <div className="text-slate-400 text-sm font-medium">Volatilitas (7 Hari)</div>
                    <div className="text-xl font-bold text-white">Rendah - Sedang</div>
                  </div>
               </div>
            </div>
            <GoldChart data={data.history} />
            <IslamicQuote />
          </div>

          <div className="space-y-6">
            <div className="bg-slate-800/50 border border-slate-700 rounded-2xl overflow-hidden backdrop-blur-sm">
              <div className="p-6 border-b border-slate-700 flex items-center justify-between">
                <h3 className="font-semibold text-white">Rekomendasi AI</h3>
                <div className="bg-amber-500/10 text-amber-500 text-[10px] px-2 py-0.5 rounded border border-amber-500/20 font-bold uppercase">Beta</div>
              </div>
              <div className="p-8 flex flex-col items-center text-center">
                <div className={`w-20 h-20 rounded-full flex items-center justify-center mb-6 shadow-lg shadow-black/20 ${getActionColor(data.analysis.recommendation.action)}`}>
                  {getActionIcon(data.analysis.recommendation.action)}
                </div>
                <h4 className="text-3xl font-bold text-white mb-2">{data.analysis.recommendation.action}</h4>
                <p className="text-slate-400 text-sm leading-relaxed italic mb-8">"{data.analysis.recommendation.reason}"</p>
                
                <div className="w-full flex flex-col gap-3">
                  <button 
                    onClick={handleWAShare}
                    className="flex items-center justify-center gap-2 w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold transition-all shadow-lg active:scale-95"
                  >
                    <Share2 className="w-4 h-4" /> Bagikan ke WhatsApp
                  </button>
                  <button 
                    onClick={() => downloadWordReport(data)}
                    className="flex items-center justify-center gap-2 w-full py-3 bg-slate-700 hover:bg-slate-600 text-white rounded-xl font-bold transition-all active:scale-95 border border-slate-600"
                  >
                    <FileText className="w-4 h-4" /> Cetak Laporan (Word)
                  </button>
                </div>
              </div>
            </div>

            <div className="bg-slate-800/30 border border-slate-700/50 rounded-2xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h5 className="text-xs font-bold text-slate-500 uppercase tracking-widest">Sumber Grounding</h5>
                <Info className="w-3.5 h-3.5 text-slate-600" />
              </div>
              <div className="space-y-3">
                {data.sources.map((source, idx) => (
                  <a key={idx} href={source.uri} target="_blank" rel="noopener noreferrer" className={`flex items-center justify-between p-3 rounded-lg transition-all group ${source.uri.includes('logammulia.com') ? 'bg-amber-500/10 border border-amber-500/20 hover:bg-amber-500/20' : 'bg-slate-800 border border-transparent hover:bg-slate-700'}`}>
                    <div className="flex flex-col truncate mr-2">
                      <span className={`text-sm truncate ${source.uri.includes('logammulia.com') ? 'text-amber-400 font-bold' : 'text-slate-300'}`}>{source.title}</span>
                      {source.uri.includes('logammulia.com') && <span className="text-[10px] text-amber-500/70 font-medium">Official Antam Source</span>}
                    </div>
                    <ExternalLink className={`w-4 h-4 transition-colors shrink-0 ${source.uri.includes('logammulia.com') ? 'text-amber-400' : 'text-slate-500 group-hover:text-amber-400'}`} />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <CommunitySection />
      )}

      <footer className="mt-16 pt-8 border-t border-slate-800 text-center text-slate-500 text-sm">
        <p>&copy; {new Date().getFullYear()} EmasPintar AI Dashboard. Data diupdate secara real-time via Gemini Search Grounding.</p>
      </footer>
    </div>
  );
};

export default App;
