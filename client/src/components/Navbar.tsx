import React from 'react';
import { Sparkles, Database, Zap, Cat, Home } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

interface NavbarProps {
  activeTab: 'home' | 'recommend' | 'dataset' | 'result';
  setActiveTab: (tab: 'home' | 'recommend' | 'dataset') => void;
  breedCount?: number;
}

const FlagID: React.FC = () => (
  <svg viewBox="0 0 24 24" className="w-full h-full rounded-full overflow-hidden block">
    <rect width="24" height="12" y="0" fill="#E70011" />
    <rect width="24" height="12" y="12" fill="#FFFFFF" />
  </svg>
);

const FlagEN: React.FC = () => (
  <svg viewBox="0 0 24 24" className="w-full h-full rounded-full overflow-hidden block">
    <rect width="24" height="24" fill="#012169" />
    <path d="M0,0 L24,24 M24,0 L0,24" stroke="#FFFFFF" strokeWidth="4" />
    <path d="M0,0 L24,24 M24,0 L0,24" stroke="#C8102E" strokeWidth="2" />
    <path d="M12,0 V24 M0,12 H24" stroke="#FFFFFF" strokeWidth="6" />
    <path d="M12,0 V24 M0,12 H24" stroke="#C8102E" strokeWidth="3.5" />
  </svg>
);

export const Navbar: React.FC<NavbarProps> = ({ activeTab, setActiveTab, breedCount = 103 }) => {
  const { lang, setLang } = useLanguage();

  return (
    <>
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 bg-white/85 backdrop-blur-xl border-b border-orange-200/60 shadow-sm shadow-orange-500/5">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 sm:h-20">
            
            {/* Brand Logo & Name */}
            <div 
              onClick={() => setActiveTab('home')}
              className="flex items-center gap-2.5 sm:gap-3.5 cursor-pointer group select-none"
            >
              <div className="relative w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-gradient-to-tr from-orange-600 via-amber-500 to-orange-400 flex items-center justify-center text-white shadow-md shadow-orange-500/30 group-hover:scale-105 group-hover:shadow-glow-orange transition-all duration-300 shrink-0">
                <Cat className="w-5 h-5 sm:w-7 sm:h-7 text-white stroke-[2.2] group-hover:animate-bounce" />
                <div className="absolute -bottom-1 -right-1 w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full bg-amber-400 border-2 border-white flex items-center justify-center">
                  <Zap className="w-2 h-2 sm:w-2.5 sm:h-2.5 text-stone-900 fill-stone-900" />
                </div>
              </div>

              <div>
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <span className="font-extrabold text-xl sm:text-2xl tracking-tight bg-gradient-to-r from-orange-600 via-amber-600 to-orange-500 bg-clip-text text-transparent">
                    CatMatch
                  </span>
                </div>
                <p className="text-[10px] sm:text-[11px] font-medium text-slate-500 hidden sm:block">
                  Futuristic Cat Breed Matcher
                </p>
              </div>
            </div>

            {/* Desktop Navigation Links + Circular Flag Language Switcher at the end */}
            <div className="hidden sm:flex items-center gap-2.5">
              <nav className="flex items-center gap-1.5 sm:gap-2 bg-orange-50/70 p-1.5 rounded-2xl border border-orange-200/50">
                <button
                  onClick={() => setActiveTab('home')}
                  className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all duration-200 ${
                    activeTab === 'home'
                      ? 'bg-white text-orange-700 shadow-sm border border-orange-200/60'
                      : 'text-slate-600 hover:text-orange-600 hover:bg-white/60'
                  }`}
                >
                  {lang === 'id' ? 'Beranda' : 'Home'}
                </button>

                <button
                  onClick={() => setActiveTab('recommend')}
                  className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-all duration-200 ${
                    activeTab === 'recommend' || activeTab === 'result'
                      ? 'bg-gradient-to-r from-orange-600 to-amber-500 text-white shadow-md shadow-orange-500/30'
                      : 'text-orange-700 hover:bg-orange-100/70'
                  }`}
                >
                  <Sparkles className="w-4 h-4 text-amber-200 animate-spin-slow" />
                  <span>{lang === 'id' ? 'Match Sekarang' : 'Match Now'}</span>
                </button>

                <button
                  onClick={() => setActiveTab('dataset')}
                  className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-all duration-200 ${
                    activeTab === 'dataset'
                      ? 'bg-white text-orange-700 shadow-sm border border-orange-200/60'
                      : 'text-slate-600 hover:text-orange-600 hover:bg-white/60'
                  }`}
                >
                  <Database className="w-4 h-4 text-orange-400" />
                  <span>{lang === 'id' ? `${breedCount} Ras` : `${breedCount} Breeds`}</span>
                </button>
              </nav>

              {/* Small Circular Flag Language Switcher right next to 104 Ras */}
              <div className="flex items-center gap-1 bg-orange-50/70 p-1 rounded-full border border-orange-200/60">
                <button
                  type="button"
                  onClick={() => setLang('id')}
                  title="Bahasa Indonesia"
                  aria-label="Bahasa Indonesia"
                  className={`w-7 h-7 rounded-full p-0.5 transition-all flex items-center justify-center ${
                    lang === 'id'
                      ? 'ring-2 ring-orange-500 bg-white shadow-sm scale-105'
                      : 'opacity-55 hover:opacity-100 hover:scale-105'
                  }`}
                >
                  <FlagID />
                </button>
                <button
                  type="button"
                  onClick={() => setLang('en')}
                  title="English"
                  aria-label="English"
                  className={`w-7 h-7 rounded-full p-0.5 transition-all flex items-center justify-center ${
                    lang === 'en'
                      ? 'ring-2 ring-orange-500 bg-white shadow-sm scale-105'
                      : 'opacity-55 hover:opacity-100 hover:scale-105'
                  }`}
                >
                  <FlagEN />
                </button>
              </div>
            </div>

            {/* Quick Mobile Action Pill + Circular Flag Switcher */}
            <div className="sm:hidden flex items-center gap-2">
              <button
                onClick={() => setActiveTab('recommend')}
                className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 text-white font-black text-xs shadow-md shadow-orange-500/25 flex items-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-100" />
                <span>Match</span>
              </button>

              <div className="flex items-center gap-1 bg-orange-50/80 p-1 rounded-full border border-orange-200/60">
                <button
                  type="button"
                  onClick={() => setLang('id')}
                  title="Bahasa Indonesia"
                  className={`w-6 h-6 rounded-full p-0.5 transition-all ${
                    lang === 'id' ? 'ring-2 ring-orange-500 bg-white shadow-xs scale-105' : 'opacity-55'
                  }`}
                >
                  <FlagID />
                </button>
                <button
                  type="button"
                  onClick={() => setLang('en')}
                  title="English"
                  className={`w-6 h-6 rounded-full p-0.5 transition-all ${
                    lang === 'en' ? 'ring-2 ring-orange-500 bg-white shadow-xs scale-105' : 'opacity-55'
                  }`}
                >
                  <FlagEN />
                </button>
              </div>
            </div>

          </div>
        </div>
      </header>

      {/* Modern Mobile Bottom Navigation Dock (Thumb-friendly for mobile phones) */}
      <div className="sm:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-xl border-t border-orange-200/80 px-3 py-2 shadow-xl shadow-orange-500/10">
        <div className="grid grid-cols-3 gap-2 max-w-md mx-auto">
          
          {/* 1. Beranda */}
          <button
            onClick={() => setActiveTab('home')}
            className={`flex flex-col items-center justify-center py-1.5 rounded-xl transition-all ${
              activeTab === 'home'
                ? 'text-orange-600 font-black bg-orange-50/80'
                : 'text-slate-500 hover:text-orange-600 font-bold'
            }`}
          >
            <Home className="w-5 h-5 mb-0.5" />
            <span className="text-[11px]">{lang === 'id' ? 'Beranda' : 'Home'}</span>
          </button>

          {/* 2. Match Sekarang (Floating Highlight Center) */}
          <button
            onClick={() => setActiveTab('recommend')}
            className={`flex flex-col items-center justify-center py-1.5 rounded-xl transition-all ${
              activeTab === 'recommend' || activeTab === 'result'
                ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white font-black shadow-md shadow-orange-500/30'
                : 'text-orange-600 hover:bg-orange-50 font-black'
            }`}
          >
            <Sparkles className="w-5 h-5 mb-0.5" />
            <span className="text-[11px]">Match</span>
          </button>

          {/* 3. 104 Ras Katalog */}
          <button
            onClick={() => setActiveTab('dataset')}
            className={`flex flex-col items-center justify-center py-1.5 rounded-xl transition-all ${
              activeTab === 'dataset'
                ? 'text-orange-600 font-black bg-orange-50/80'
                : 'text-slate-500 hover:text-orange-600 font-bold'
            }`}
          >
            <Database className="w-5 h-5 mb-0.5" />
            <span className="text-[11px]">{lang === 'id' ? `${breedCount} Ras` : `${breedCount} Breeds`}</span>
          </button>

        </div>
      </div>
    </>
  );
};
