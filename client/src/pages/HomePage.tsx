import React from 'react';
import { Sparkles, ArrowRight, Sliders, MessageSquare, Database, Award, Zap, Sun, Moon } from 'lucide-react';
import { AnimatedCatMascot } from '../components/AnimatedCatMascot';
import { useLanguage } from '../context/LanguageContext';

interface HomePageProps {
  theme: 'light' | 'dark';
  breedCount?: number;
  onToggleTheme: () => void;
  onStartRecommend: () => void;
  onExploreDataset: () => void;
}

export const HomePage: React.FC<HomePageProps> = ({ theme, breedCount = 103, onToggleTheme, onStartRecommend, onExploreDataset }) => {
  const { lang } = useLanguage();
  const isEn = lang === 'en';

  return (
    <div className="space-y-16 py-8">
      
      {/* Bright & Warm Hero Section with Soft Tiger Stripes Texture */}
      <section className="relative overflow-hidden rounded-3xl tiger-pattern-light text-slate-900 p-5 sm:p-14 lg:p-16 shadow-xl border-2 border-orange-200/80 shadow-orange-500/10">
        
        {/* Soft Glowing Ambient Orbs */}
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-[30rem] h-[30rem] bg-orange-300/30 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/4 -mb-20 w-80 h-80 bg-amber-300/25 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-1/2 left-0 w-60 h-60 bg-rose-300/20 rounded-full blur-2xl pointer-events-none" />

        {/* Floating Playful Cat Paw Prints Background */}
        <div className="absolute top-10 right-1/3 text-orange-400/25 text-3xl font-black select-none pointer-events-none animate-paw-drift" style={{ animationDelay: '0s' }}>
          🐾
        </div>
        <div className="absolute bottom-16 left-10 text-orange-400/25 text-4xl font-black select-none pointer-events-none animate-paw-drift" style={{ animationDelay: '2s' }}>
          🐾
        </div>
        <div className="absolute top-1/2 right-12 text-amber-500/20 text-2xl font-black select-none pointer-events-none animate-paw-drift" style={{ animationDelay: '1.2s' }}>
          🐾
        </div>

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 items-center">
          
          {/* Left Column: Hero Texts & CTA */}
          <div className="lg:col-span-7 space-y-5 sm:space-y-7">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/80 backdrop-blur-xl border border-orange-300 text-[11px] sm:text-xs font-bold text-orange-700 shadow-sm">
              <Zap className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-orange-500 fill-orange-500 animate-bounce" />
              <span>CatMatch Next-Gen • AI Powered Matching</span>
            </div>

            <h1 className="text-2xl sm:text-5xl font-extrabold tracking-tight leading-[1.2] text-slate-900">
              {isEn ? (
                <>
                  Find Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-600 via-amber-600 to-orange-500">Purrfect Cat Soulmate</span> with High-Precision AI
                </>
              ) : (
                <>
                  Temukan <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-600 via-amber-600 to-orange-500">Soulmate Kucingmu</span> dengan AI Presisi Tinggi
                </>
              )}
            </h1>

            <p className="text-sm sm:text-lg text-slate-700 leading-relaxed max-w-2xl font-normal">
              {isEn ? (
                <>
                  Welcome to <strong>CatMatch</strong>! Every cat has a unique aura and personality. Our intelligent algorithm matches your lifestyle, home environment, and daily energy with {breedCount} official world cat breeds accurately and effortlessly.
                </>
              ) : (
                <>
                  Selamat datang di <strong>CatMatch</strong>! Setiap kucing punya aura dan kepribadian istimewa. Algoritma cerdas kami mencocokkan gaya hidup, hunian, dan energi harianmu dengan {breedCount} ras resmi dunia secara akurat dan menyenangkan.
                </>
              )}
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 pt-1 sm:pt-2">
              <button
                onClick={onStartRecommend}
                className="w-full sm:w-auto px-7 py-3.5 sm:py-4 rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-extrabold text-sm sm:text-base shadow-lg shadow-orange-500/30 hover:shadow-glow-orange hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2.5 group"
              >
                <span>{isEn ? 'Find My Cat Soulmate' : 'Mulai Cari Soulmate'}</span>
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>

              <button
                onClick={onExploreDataset}
                className="w-full sm:w-auto px-6 py-3.5 sm:py-4 rounded-2xl bg-white/85 hover:bg-white text-orange-800 font-bold text-sm sm:text-base backdrop-blur-md border border-orange-300 hover:border-orange-400 shadow-sm transition-all flex items-center justify-center gap-2"
              >
                <Database className="w-4 h-4 sm:w-5 sm:h-5 text-orange-500" />
                <span>{isEn ? `Explore ${breedCount} Breeds` : `Jelajahi ${breedCount} Ras`}</span>
              </button>
            </div>

            {/* Futuristic Live Metrics Bar */}
            <div className="pt-5 sm:pt-6 border-t border-orange-300/60 grid grid-cols-3 gap-3 sm:gap-6 text-center sm:text-left">
              <div>
                <p className="text-2xl sm:text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-orange-600 to-amber-600">
                  {breedCount}
                </p>
                <p className="text-[10px] sm:text-xs text-orange-900/70 font-semibold uppercase tracking-wider mt-0.5">
                  {isEn ? 'Official Breeds' : 'Ras Resmi'}
                </p>
              </div>
              <div>
                <p className="text-2xl sm:text-4xl font-black text-amber-600">
                  100%
                </p>
                <p className="text-[10px] sm:text-xs text-orange-900/70 font-semibold uppercase tracking-wider mt-0.5">
                  {isEn ? 'Accurate Scoring' : 'Scoring Akurat'}
                </p>
              </div>
              <div>
                <p className="text-2xl sm:text-4xl font-black text-orange-600">
                  Gemini
                </p>
                <p className="text-[10px] sm:text-xs text-orange-900/70 font-semibold uppercase tracking-wider mt-0.5">
                  AI Insight
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: Seamless Borderless Tiger Cat Mascot */}
          <div className="lg:col-span-5 flex flex-col items-center justify-center relative">
            <AnimatedCatMascot />
          </div>

        </div>
      </section>

      {/* Fun & Intuitive Feature Cards */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        <div className="bg-white/90 rounded-3xl p-8 border border-orange-200/70 shadow-card hover:shadow-glow-orange hover:-translate-y-1 transition-all duration-300 group">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-orange-600 to-amber-500 text-white flex items-center justify-center mb-6 shadow-md shadow-orange-500/25 group-hover:scale-110 transition-transform">
            <Sliders className="w-7 h-7" />
          </div>
          <h3 className="text-xl font-bold text-slate-900 mb-2.5">
            {isEn ? 'Fun & Precise Questionnaire' : 'Kuesioner Presisi & Fun'}
          </h3>
          <p className="text-sm text-slate-600 leading-relaxed">
            {isEn
              ? 'Set your preferences for activity, affection, grooming needs, and family friendliness with intuitive sliders and realtime visuals.'
              : 'Atur preferensi aktivitas, manja/afeksi, kebutuhan sisir bulu, hingga keramahan keluarga dengan kontrol slider intuitif dan visual realtime.'}
          </p>
        </div>

        <div className="bg-white/90 rounded-3xl p-8 border border-orange-200/70 shadow-card hover:shadow-glow-orange hover:-translate-y-1 transition-all duration-300 group">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-amber-500 to-yellow-400 text-stone-900 flex items-center justify-center mb-6 shadow-md shadow-amber-500/25 group-hover:scale-110 transition-transform">
            <MessageSquare className="w-7 h-7" />
          </div>
          <h3 className="text-xl font-bold text-slate-900 mb-2.5">
            {isEn ? 'Tell Us in Natural Language' : 'Ceritakan dengan Bahasa Alami'}
          </h3>
          <p className="text-sm text-slate-600 leading-relaxed">
            {isEn ? (
              <>
                Just share your story: <em>"I live in a studio apartment and work late, looking for a calm and quiet cat"</em>. Gemini AI extracts your profile instantly!
              </>
            ) : (
              <>
                Tinggal curhat: <em>"Aku tinggal di apartemen studio dan sering kerja lembur, butuh kucing santai yang senyap"</em>. AI Gemini langsung mengekstrak profilnya!
              </>
            )}
          </p>
        </div>

        <div className="bg-white/90 rounded-3xl p-8 border border-orange-200/70 shadow-card hover:shadow-glow-orange hover:-translate-y-1 transition-all duration-300 group">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-rose-500 to-orange-500 text-white flex items-center justify-center mb-6 shadow-md shadow-rose-500/25 group-hover:scale-110 transition-transform">
            <Award className="w-7 h-7" />
          </div>
          <h3 className="text-xl font-bold text-slate-900 mb-2.5">
            {isEn ? 'Why It Matches? Proven Insights' : 'Kenapa Cocok? Ada Buktinya'}
          </h3>
          <p className="text-sm text-slate-600 leading-relaxed">
            {isEn
              ? 'Not just random guesses. Get a 0–100% compatibility index, trait breakdown, and personalized AI explanation for why each breed fits you.'
              : 'Bukan sekadar rekomendasi acak. Dapatkan indeks persentase kecocokan 0–100%, breakdown per atribut, dan narasi personal AI mengapa ras ini cocok untukmu.'}
          </p>
        </div>

      </section>

      {/* How it works bright warm banner */}
      <section className="bg-gradient-to-br from-orange-50 via-amber-50/80 to-white dark:from-stone-900 dark:via-stone-900 dark:to-orange-950/70 text-slate-900 dark:text-stone-100 rounded-3xl p-8 sm:p-12 shadow-lg border-2 border-orange-200/80 dark:border-orange-500/30">
        <div className="max-w-3xl space-y-6">
          <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-widest text-orange-700 bg-orange-100/90 dark:bg-orange-950/60 px-3 py-1 rounded-full border border-orange-300 dark:border-orange-700/40">
            <Sparkles className="w-3.5 h-3.5 text-orange-500" />
            {isEn ? 'Smart System Workflow' : 'Alur Sistem Cerdas'}
          </div>

          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            {isEn ? 'Transparent, Fast, & Enjoyable' : 'Transparan, Cepat, & Menyenangkan'}
          </h2>
          
          <div className="space-y-4 pt-2">
            <div className="flex items-start gap-4">
              <div className="w-9 h-9 rounded-xl bg-orange-500 text-white flex items-center justify-center font-black text-sm shrink-0 shadow-md shadow-orange-500/25">1</div>
              <div>
                <h4 className="font-bold text-slate-900 text-base">
                  {isEn ? 'Input Preferences' : 'Input Preferensi'}
                </h4>
                <p className="text-xs text-slate-600 mt-0.5">
                  {isEn
                    ? 'Use the interactive questionnaire or type a free-form description in everyday language.'
                    : 'Gunakan kuesioner interaktif atau ketik deskripsi bebas dalam bahasa Indonesia sehari-hari.'}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-9 h-9 rounded-xl bg-amber-500 text-white flex items-center justify-center font-black text-sm shrink-0 shadow-md shadow-amber-500/25">2</div>
              <div>
                <h4 className="font-bold text-slate-900 text-base">
                  {isEn ? 'Deterministic Compatibility Engine' : 'Mesin Kecocokan Deterministik'}
                </h4>
                <p className="text-xs text-slate-600 mt-0.5">
                  {isEn
                    ? `The system calculates mathematical compatibility across ${breedCount} curated cat breed profiles.`
                    : `Sistem menghitung kesesuaian matematis terhadap ${breedCount} dataset ras kucing terkurasi.`}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-9 h-9 rounded-xl bg-orange-600 text-white flex items-center justify-center font-black text-sm shrink-0 shadow-md shadow-orange-600/25">3</div>
              <div>
                <h4 className="font-bold text-slate-900 text-base">
                  {isEn ? 'Recommendations & AI Story' : 'Hasil Rekomendasi & AI Story'}
                </h4>
                <p className="text-xs text-slate-600 mt-0.5">
                  {isEn
                    ? 'Get your top pick card, best alternatives, and personalized explanations to help you choose your dream cat.'
                    : 'Top pick card, alternatif terbaik, dan penjelasan personal siap membantumu memilih kucing idaman.'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Compact Light / Dark Mode Switcher at the very bottom of HomePage */}
      <div className="flex justify-center pt-2">
        <div className="inline-flex items-center gap-1 p-1 rounded-full bg-white/90 border border-orange-200/80 shadow-sm text-xs">
          <button
            type="button"
            onClick={() => theme !== 'light' && onToggleTheme()}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold transition-all ${
              theme === 'light'
                ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-xs'
                : 'text-slate-500 hover:text-orange-500'
            }`}
          >
            <Sun className="w-3 h-3" />
            <span>{isEn ? 'Light' : 'Terang'}</span>
          </button>
          <button
            type="button"
            onClick={() => theme !== 'dark' && onToggleTheme()}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold transition-all ${
              theme === 'dark'
                ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-xs'
                : 'text-slate-500 hover:text-orange-500'
            }`}
          >
            <Moon className="w-3 h-3" />
            <span>{isEn ? 'Dark' : 'Gelap'}</span>
          </button>
        </div>
      </div>

    </div>
  );
};
