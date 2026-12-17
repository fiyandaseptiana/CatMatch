import React, { useState } from 'react';
import { 
  Sparkles, Sliders, MessageSquare, Building2, Home, Trees, 
  Activity, Heart, Scissors, Volume2, ShieldAlert, Baby, 
  ArrowRight, RotateCcw, AlertCircle, CheckCircle2, Loader2, Info, Zap
} from 'lucide-react';
import { UserPreferences, RecommendationResponse } from '../types';
import { getRecommendations, parseNaturalLanguage } from '../api/client';
import { useLanguage } from '../context/LanguageContext';

interface RecommendPageProps {
  breedCount?: number;
  onRecommendationReady: (response: RecommendationResponse) => void;
}

const DEFAULT_PREFERENCES: UserPreferences = {
  living_environment: 'house_small',
  preferred_size: 'medium',
  activity_level: 3,
  affection_preference: 4,
  grooming_preference: 2,
  social_preference: 3,
  vocalisation_preference: 2,
  shedding_tolerance: 2,
  child_friendly_requirement: 1,
  dog_friendly_requirement: 1,
};

const NL_EXAMPLES = [
  'Saya tinggal di apartemen kecil dan bekerja 9-5. Saya ingin kucing yang tenang, penyayang, santai, dan tidak perlu sering grooming.',
  'Saya punya rumah dengan halaman dan 2 anak kecil. Saya mencari kucing yang aktif, cerdas, suka diajak main, dan sabar.',
  'Saya sensitif terhadap bulu rontok dan ingin kucing yang hampir tidak rontok, mandiri, tidak terlalu berisik meong-meong.',
];

export const RecommendPage: React.FC<RecommendPageProps> = ({ breedCount = 103, onRecommendationReady }) => {
  const { lang } = useLanguage();
  const isEn = lang === 'en';
  const isId = lang === 'id';
  const [activeTab, setActiveTab] = useState<'form' | 'nl'>('form');
  const [preferences, setPreferences] = useState<UserPreferences>(DEFAULT_PREFERENCES);
  const [nlText, setNlText] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [parsing, setParsing] = useState(false);
  const [parsedPrefs, setParsedPrefs] = useState<UserPreferences | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSliderChange = (field: keyof UserPreferences, value: number) => {
    setPreferences((prev) => ({ ...prev, [field]: value }));
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const result = await getRecommendations(preferences, 'form');
      onRecommendationReady(result);
    } catch (err: any) {
      setError(err.message || 'Terjadi kesalahan saat memproses rekomendasi.');
    } finally {
      setLoading(false);
    }
  };

  const handleParseNL = async (): Promise<UserPreferences | null> => {
    if (!nlText.trim() || nlText.trim().length < 15) {
      setError('Deskripsi terlalu pendek. Tuliskan minimal 1-2 kalimat mengenai kondisi atau keinginan Anda.');
      return null;
    }

    setError(null);
    setParsing(true);

    try {
      const res = await parseNaturalLanguage(nlText);
      setParsedPrefs(res.parsed_preferences);
      setPreferences(res.parsed_preferences);
      return res.parsed_preferences;
    } catch (err: any) {
      setError(err.message || 'Gagal menganalisis teks dengan Gemini AI.');
      return null;
    } finally {
      setParsing(false);
    }
  };

  const handleNLSubmit = async () => {
    let targetPrefs = parsedPrefs;
    if (!targetPrefs) {
      targetPrefs = await handleParseNL();
      if (!targetPrefs) return;
    }
    setError(null);
    setLoading(true);

    try {
      const result = await getRecommendations(targetPrefs, 'natural_language');
      onRecommendationReady(result);
    } catch (err: any) {
      setError(err.message || 'Terjadi kesalahan saat memproses rekomendasi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-6 space-y-8">
      
      {/* Header */}
      <div className="text-center space-y-3 relative">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gradient-to-r from-orange-500/15 to-amber-500/15 border border-orange-300 text-orange-800 text-xs font-black uppercase tracking-wider shadow-xs">
          <Zap className="w-3.5 h-3.5 text-orange-600 fill-orange-600 animate-pulse" />
          <span>CatMatch AI Wizard</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-black text-slate-950 tracking-tight flex items-center justify-center gap-2 flex-wrap">
          <span>{isEn ? 'Find Your Dream Cat' : 'Temukan Kucing Impianmu'}</span>
          <span className="text-2xl sm:text-4xl animate-bounce">🐾</span>
        </h1>
        <p className="text-slate-600 text-sm max-w-xl mx-auto">
          {isEn
            ? 'Adjust your dream criteria via interactive controls or tell us about your daily routine in natural language.'
            : 'Atur kriteria impianmu lewat kontrol interaktif atau ceritakan keseharianmu dengan bahasa santai.'}
        </p>
      </div>

      {/* Futuristic Mode Switcher Tabs */}
      <div className="bg-orange-100/70 p-1.5 rounded-2xl flex max-w-md mx-auto shadow-inner border border-orange-200">
        <button
          type="button"
          onClick={() => { setActiveTab('form'); setError(null); }}
          className={`flex-1 py-3 rounded-xl font-bold text-xs sm:text-sm transition-all flex items-center justify-center gap-2 ${
            activeTab === 'form'
              ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-md shadow-orange-500/25'
              : 'text-slate-600 hover:text-orange-700'
          }`}
        >
          <Sliders className="w-4 h-4" />
          <span>{isEn ? 'Questionnaire Form' : 'Form Kuesioner'}</span>
        </button>

        <button
          type="button"
          onClick={() => { setActiveTab('nl'); setError(null); }}
          className={`flex-1 py-3 rounded-xl font-bold text-xs sm:text-sm transition-all flex items-center justify-center gap-2 ${
            activeTab === 'nl'
              ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-md shadow-orange-500/25'
              : 'text-slate-600 hover:text-orange-700'
          }`}
        >
          <MessageSquare className="w-4 h-4" />
          <span>{isEn ? 'AI Story (Chat)' : 'Cerita AI (Chat)'}</span>
        </button>
      </div>

      {error && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl text-rose-800 text-sm flex items-start gap-3 animate-fade-in shadow-xs">
          <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">Perhatian</p>
            <p className="text-xs text-rose-700 mt-0.5">{error}</p>
          </div>
        </div>
      )}

      {/* TAB 1: FORM TERSTRUKTUR */}
      {activeTab === 'form' && (
        <form onSubmit={handleFormSubmit} className="bg-white/95 border-2 border-orange-200/80 rounded-3xl p-6 sm:p-10 shadow-xl shadow-orange-500/5 space-y-10">
          
          {/* 1. Lingkungan Tempat Tinggal */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-orange-100">
              <span className="w-7 h-7 rounded-xl bg-orange-500 text-white flex items-center justify-center font-black text-xs shadow-xs shadow-orange-500/30">1</span>
              <h3 className="font-extrabold text-slate-900 text-base">{isId ? 'Lingkungan Tempat Tinggal' : 'Living Environment'}</h3>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              {[
                { id: 'apartment', label: isId ? 'Apartemen / Kost' : 'Apartment / Studio', desc: isId ? 'Ruangan indoor terbatas, tanpa pekarangan luas' : 'Limited indoor space, without a large yard', icon: Building2 },
                { id: 'house_small', label: isId ? 'Rumah Standar' : 'Standard House', desc: isId ? 'Rumah dengan ruang santai sedang atau balkon' : 'House with moderate living space or balcony', icon: Home },
                { id: 'house_large', label: isId ? 'Rumah Luas' : 'Large House', desc: isId ? 'Rumah besar dengan halaman / area bermain bebas' : 'Spacious house with yard / free play area', icon: Trees },
              ].map((item) => {
                const Icon = item.icon;
                const selected = preferences.living_environment === item.id;
                return (
                  <button
                    type="button"
                    key={item.id}
                    onClick={() => setPreferences({ ...preferences, living_environment: item.id as any })}
                    className={`p-4 rounded-2xl border-2 text-left transition-all duration-200 flex flex-col justify-between ${
                      selected
                        ? 'border-orange-500 bg-orange-50/70 shadow-md shadow-orange-500/10'
                        : 'border-slate-200 hover:border-orange-300 bg-white'
                    }`}
                  >
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${selected ? 'bg-orange-500 text-white shadow-xs' : 'bg-orange-100/60 text-orange-800'}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="font-extrabold text-sm text-slate-900">{item.label}</p>
                      <p className="text-xs text-slate-500 mt-1">{item.desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Ukuran Kucing */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-orange-100">
              <span className="w-7 h-7 rounded-xl bg-orange-500 text-white flex items-center justify-center font-black text-xs shadow-xs shadow-orange-500/30">2</span>
              <h3 className="font-extrabold text-slate-900 text-base">{isId ? 'Ukuran Kucing Idaman' : 'Preferred Cat Size'}</h3>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { id: 'small', label: isId ? 'Kecil' : 'Small', desc: '< 3.5 kg' },
                { id: 'medium', label: isId ? 'Sedang' : 'Medium', desc: '3.5 – 6 kg' },
                { id: 'large', label: isId ? 'Besar' : 'Large', desc: '> 6 kg' },
                { id: 'any', label: isId ? 'Bebas' : 'Any', desc: isId ? 'Semua Ukuran' : 'All Sizes' },
              ].map((item) => {
                const selected = preferences.preferred_size === item.id;
                return (
                  <button
                    type="button"
                    key={item.id}
                    onClick={() => setPreferences({ ...preferences, preferred_size: item.id as any })}
                    className={`p-3.5 rounded-2xl border-2 text-center transition-all ${
                      selected
                        ? 'border-orange-500 bg-orange-50 font-extrabold text-orange-950 shadow-sm'
                        : 'border-slate-200 hover:border-orange-200 text-slate-700 bg-white'
                    }`}
                  >
                    <p className="text-sm font-bold">{item.label}</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">{item.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Karakter & Perilaku Sliders */}
          <div className="space-y-6">
            <div className="flex items-center gap-2 pb-2 border-b border-orange-100">
              <span className="w-7 h-7 rounded-xl bg-orange-500 text-white flex items-center justify-center font-black text-xs shadow-xs shadow-orange-500/30">3</span>
              <h3 className="font-extrabold text-slate-900 text-base">{isId ? 'Karakteristik & Perawatan Harian' : 'Daily Characteristics & Care'}</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-7">
              
              {/* Activity level */}
              <div className="space-y-3 bg-white p-5 rounded-2xl border border-orange-200/80 shadow-xs hover:border-orange-400/80 hover:shadow-card transition-all">
                <div className="flex justify-between items-center text-sm">
                  <label className="font-extrabold text-slate-800 flex items-center gap-2">
                    <span className="p-1.5 rounded-lg bg-orange-100 text-orange-600">
                      <Activity className="w-4 h-4" />
                    </span>
                    {isId ? 'Tingkat Aktivitas' : 'Activity Level'}
                  </label>
                  <span className="text-xs font-black px-3 py-1 rounded-xl bg-gradient-to-r from-orange-500/10 to-amber-500/10 border border-orange-300 text-orange-900 shadow-xs">
                    {(isId
                      ? ['', '😴 Rebahan Santai', '😌 Santai', '⚖️ Sedang', '⚡ Aktif Lincah', '🏃 Super Energik']
                      : ['', '😴 Couch Potato', '😌 Relaxed', '⚖️ Moderate', '⚡ Playful', '🏃 Super Energetic'])[preferences.activity_level]}
                  </span>
                </div>
                
                <input
                  type="range"
                  min="1"
                  max="5"
                  step="1"
                  value={preferences.activity_level}
                  onChange={(e) => handleSliderChange('activity_level', parseInt(e.target.value))}
                />

                {/* Step dots & labels */}
                <div className="flex justify-between items-center pt-0.5">
                  {[1, 2, 3, 4, 5].map((lvl) => (
                    <button
                      type="button"
                      key={lvl}
                      onClick={() => handleSliderChange('activity_level', lvl)}
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-md transition-all ${
                        preferences.activity_level === lvl
                          ? 'bg-orange-500 text-white shadow-xs scale-105'
                          : 'text-slate-400 hover:text-orange-600 hover:bg-orange-50'
                      }`}
                    >
                      Lv.{lvl}
                    </button>
                  ))}
                </div>
                <div className="flex justify-between text-[11px] text-slate-400 font-medium">
                  <span>{isId ? 'Tenang & Gemar Tidur' : 'Calm & Loves Sleeping'}</span>
                  <span>{isId ? 'Super Lincah & Main Terus' : 'Very Active & Playful'}</span>
                </div>
              </div>

              {/* Affection preference */}
              <div className="space-y-3 bg-white p-5 rounded-2xl border border-orange-200/80 shadow-xs hover:border-orange-400/80 hover:shadow-card transition-all">
                <div className="flex justify-between items-center text-sm">
                  <label className="font-extrabold text-slate-800 flex items-center gap-2">
                    <span className="p-1.5 rounded-lg bg-rose-100 text-rose-500">
                      <Heart className="w-4 h-4" />
                    </span>
                    {isId ? 'Kebutuhan Kasih Sayang' : 'Affection Preference'}
                  </label>
                  <span className="text-xs font-black px-3 py-1 rounded-xl bg-gradient-to-r from-rose-500/10 to-orange-500/10 border border-rose-300 text-rose-900 shadow-xs">
                    {(isId
                      ? ['', '🧍 Mandiri', '🙂 Cukup Manis', '⚖️ Wajar', '🤗 Sangat Manja', '😻 Nempel Terus']
                      : ['', '🧍 Independent', '🙂 Sweet', '⚖️ Balanced', '🤗 Very Cuddly', '😻 Velcro Cat'])[preferences.affection_preference]}
                  </span>
                </div>

                <input
                  type="range"
                  min="1"
                  max="5"
                  step="1"
                  value={preferences.affection_preference}
                  onChange={(e) => handleSliderChange('affection_preference', parseInt(e.target.value))}
                />

                <div className="flex justify-between items-center pt-0.5">
                  {[1, 2, 3, 4, 5].map((lvl) => (
                    <button
                      type="button"
                      key={lvl}
                      onClick={() => handleSliderChange('affection_preference', lvl)}
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-md transition-all ${
                        preferences.affection_preference === lvl
                          ? 'bg-rose-500 text-white shadow-xs scale-105'
                          : 'text-slate-400 hover:text-rose-600 hover:bg-rose-50'
                      }`}
                    >
                      Lv.{lvl}
                    </button>
                  ))}
                </div>
                <div className="flex justify-between text-[11px] text-slate-400 font-medium">
                  <span>{isId ? 'Mandiri & Kalem' : 'Independent & Calm'}</span>
                  <span>{isId ? 'Suka Nempel & Manja' : 'Cuddly & Clingy'}</span>
                </div>
              </div>

              {/* Grooming preference */}
              <div className="space-y-3 bg-white p-5 rounded-2xl border border-orange-200/80 shadow-xs hover:border-orange-400/80 hover:shadow-card transition-all">
                <div className="flex justify-between items-center text-sm">
                  <label className="font-extrabold text-slate-800 flex items-center gap-2">
                    <span className="p-1.5 rounded-lg bg-amber-100 text-amber-600">
                      <Scissors className="w-4 h-4" />
                    </span>
                    {isId ? 'Perawatan Bulu (Grooming)' : 'Coat Grooming'}
                  </label>
                  <span className="text-xs font-black px-3 py-1 rounded-xl bg-gradient-to-r from-amber-500/10 to-orange-500/10 border border-amber-300 text-amber-900 shadow-xs">
                    {(isId
                      ? ['', '✨ Praktis / Minimal', '🧼 Jarang', '⚖️ Berkala', '💅 Rutin', '👑 Perawatan Ekstra']
                      : ['', '✨ Minimal', '🧼 Occasional', '⚖️ Regular', '💅 Frequent', '👑 High Maintenance'])[preferences.grooming_preference]}
                  </span>
                </div>

                <input
                  type="range"
                  min="1"
                  max="5"
                  step="1"
                  value={preferences.grooming_preference}
                  onChange={(e) => handleSliderChange('grooming_preference', parseInt(e.target.value))}
                />

                <div className="flex justify-between items-center pt-0.5">
                  {[1, 2, 3, 4, 5].map((lvl) => (
                    <button
                      type="button"
                      key={lvl}
                      onClick={() => handleSliderChange('grooming_preference', lvl)}
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-md transition-all ${
                        preferences.grooming_preference === lvl
                          ? 'bg-amber-600 text-white shadow-xs scale-105'
                          : 'text-slate-400 hover:text-amber-600 hover:bg-amber-50'
                      }`}
                    >
                      Lv.{lvl}
                    </button>
                  ))}
                </div>
                <div className="flex justify-between text-[11px] text-slate-400 font-medium">
                  <span>{isId ? 'Bulu Pendek / Tanpa Bulu' : 'Short / Hairless Coat'}</span>
                  <span>{isId ? 'Bulu Panjang Lebat' : 'Long Fluffy Coat'}</span>
                </div>
              </div>

              {/* Shedding tolerance */}
              <div className="space-y-3 bg-white p-5 rounded-2xl border border-orange-200/80 shadow-xs hover:border-orange-400/80 hover:shadow-card transition-all">
                <div className="flex justify-between items-center text-sm">
                  <label className="font-extrabold text-slate-800 flex items-center gap-2">
                    <span className="p-1.5 rounded-lg bg-orange-100 text-orange-600">
                      <ShieldAlert className="w-4 h-4" />
                    </span>
                    {isId ? 'Toleransi Rontok Bulu' : 'Shedding Tolerance'}
                  </label>
                  <span className="text-xs font-black px-3 py-1 rounded-xl bg-gradient-to-r from-orange-500/10 to-amber-500/10 border border-orange-300 text-orange-900 shadow-xs">
                    {(isId
                      ? ['', '🚫 Sangat Sedikit / Anti Rontok', '👌 Sedikit', '⚖️ Normal', '☁️ Toleran Rontok', '🦁 Bebas']
                      : ['', '🚫 Hypoallergenic / Minimal', '👌 Low', '⚖️ Normal', '☁️ Tolerant', '🦁 Any Shedding'])[preferences.shedding_tolerance]}
                  </span>
                </div>

                <input
                  type="range"
                  min="1"
                  max="5"
                  step="1"
                  value={preferences.shedding_tolerance}
                  onChange={(e) => handleSliderChange('shedding_tolerance', parseInt(e.target.value))}
                />

                <div className="flex justify-between items-center pt-0.5">
                  {[1, 2, 3, 4, 5].map((lvl) => (
                    <button
                      type="button"
                      key={lvl}
                      onClick={() => handleSliderChange('shedding_tolerance', lvl)}
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-md transition-all ${
                        preferences.shedding_tolerance === lvl
                          ? 'bg-orange-600 text-white shadow-xs scale-105'
                          : 'text-slate-400 hover:text-orange-600 hover:bg-orange-50'
                      }`}
                    >
                      Lv.{lvl}
                    </button>
                  ))}
                </div>
                <div className="flex justify-between text-[11px] text-slate-400 font-medium">
                  <span>{isId ? 'Sensitif / Alergi Bulu' : 'Sensitive / Allergic'}</span>
                  <span>{isId ? 'Tidak Masalah Rontok' : 'Fine with Shedding'}</span>
                </div>
              </div>

              {/* Vocalisation */}
              <div className="space-y-3 bg-white p-5 rounded-2xl border border-orange-200/80 shadow-xs hover:border-orange-400/80 hover:shadow-card transition-all">
                <div className="flex justify-between items-center text-sm">
                  <label className="font-extrabold text-slate-800 flex items-center gap-2">
                    <span className="p-1.5 rounded-lg bg-sky-100 text-sky-600">
                      <Volume2 className="w-4 h-4" />
                    </span>
                    {isId ? 'Toleransi Suara (Meong)' : 'Vocalisation (Meowing)'}
                  </label>
                  <span className="text-xs font-black px-3 py-1 rounded-xl bg-gradient-to-r from-sky-500/10 to-orange-500/10 border border-sky-300 text-sky-900 shadow-xs">
                    {(isId
                      ? ['', '🤫 Senyap Tenang', '🔈 Pendiam', '⚖️ Wajar', '🗣️ Suka Ngobrol', '📢 Bawel Ekstra']
                      : ['', '🤫 Very Quiet', '🔈 Soft-Spoken', '⚖️ Moderate', '🗣️ Chatty', '📢 Very Vocal'])[preferences.vocalisation_preference]}
                  </span>
                </div>

                <input
                  type="range"
                  min="1"
                  max="5"
                  step="1"
                  value={preferences.vocalisation_preference}
                  onChange={(e) => handleSliderChange('vocalisation_preference', parseInt(e.target.value))}
                />

                <div className="flex justify-between items-center pt-0.5">
                  {[1, 2, 3, 4, 5].map((lvl) => (
                    <button
                      type="button"
                      key={lvl}
                      onClick={() => handleSliderChange('vocalisation_preference', lvl)}
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-md transition-all ${
                        preferences.vocalisation_preference === lvl
                          ? 'bg-sky-600 text-white shadow-xs scale-105'
                          : 'text-slate-400 hover:text-sky-600 hover:bg-sky-50'
                      }`}
                    >
                      Lv.{lvl}
                    </button>
                  ))}
                </div>
                <div className="flex justify-between text-[11px] text-slate-400 font-medium">
                  <span>{isId ? 'Senyap & Tenang' : 'Quiet & Peaceful'}</span>
                  <span>{isId ? 'Vokal & Suka Menyahut' : 'Vocal & Talkative'}</span>
                </div>
              </div>

              {/* Social preference */}
              <div className="space-y-3 bg-white p-5 rounded-2xl border border-orange-200/80 shadow-xs hover:border-orange-400/80 hover:shadow-card transition-all">
                <div className="flex justify-between items-center text-sm">
                  <label className="font-extrabold text-slate-800 flex items-center gap-2">
                    <span className="p-1.5 rounded-lg bg-amber-100 text-amber-600">
                      <Sparkles className="w-4 h-4" />
                    </span>
                    {isId ? 'Interaksi Sosial & Tamu' : 'Social & Guest Interaction'}
                  </label>
                  <span className="text-xs font-black px-3 py-1 rounded-xl bg-gradient-to-r from-amber-500/10 to-orange-500/10 border border-amber-300 text-amber-900 shadow-xs">
                    {(isId
                      ? ['', '🏝️ Suka Sendirian', '🛋️ Santai', '⚖️ Moderat', '👥 Ramah Tamu', '🎉 Super Sosial']
                      : ['', '🏝️ Solitary', '🛋️ Relaxed', '⚖️ Moderate', '👥 Guest Friendly', '🎉 Super Social'])[preferences.social_preference]}
                  </span>
                </div>

                <input
                  type="range"
                  min="1"
                  max="5"
                  step="1"
                  value={preferences.social_preference}
                  onChange={(e) => handleSliderChange('social_preference', parseInt(e.target.value))}
                />

                <div className="flex justify-between items-center pt-0.5">
                  {[1, 2, 3, 4, 5].map((lvl) => (
                    <button
                      type="button"
                      key={lvl}
                      onClick={() => handleSliderChange('social_preference', lvl)}
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-md transition-all ${
                        preferences.social_preference === lvl
                          ? 'bg-amber-600 text-white shadow-xs scale-105'
                          : 'text-slate-400 hover:text-amber-600 hover:bg-amber-50'
                      }`}
                    >
                      Lv.{lvl}
                    </button>
                  ))}
                </div>
                <div className="flex justify-between text-[11px] text-slate-400 font-medium">
                  <span>{isId ? 'Nyaman Ditinggal Kerja' : 'Fine Left Alone at Work'}</span>
                  <span>{isId ? 'Suka Ditemani Setiap Saat' : 'Loves Constant Company'}</span>
                </div>
              </div>

            </div>
          </div>

          {/* 4. Kondisi Keluarga & Rumah */}
          <div className="space-y-4 pt-2">
            <div className="flex items-center gap-2 pb-2 border-b border-orange-100">
              <span className="w-7 h-7 rounded-xl bg-orange-500 text-white flex items-center justify-center font-black text-xs shadow-xs shadow-orange-500/30">4</span>
              <h3 className="font-extrabold text-slate-900 text-base">{isId ? 'Kondisi Keluarga (Opsional)' : 'Family Conditions (Optional)'}</h3>
            </div>

            <div className="grid grid-cols-1 gap-4">
              <div className="p-4 rounded-2xl bg-orange-50/50 border border-orange-200 space-y-2">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                    <Baby className="w-4 h-4 text-orange-600" />
                    {isId ? 'Ada Anak Kecil di Rumah?' : 'Young Children at Home?'}
                  </label>
                  <span className="text-xs font-extrabold text-orange-800">
                    {preferences.child_friendly_requirement > 1
                      ? (isId ? `Wajib Ramah Anak (${preferences.child_friendly_requirement}/5)` : `Must Be Child-Friendly (${preferences.child_friendly_requirement}/5)`)
                      : (isId ? 'Tidak Ada / Bebas' : 'None / Any')}
                  </span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={preferences.child_friendly_requirement}
                  onChange={(e) => handleSliderChange('child_friendly_requirement', parseInt(e.target.value))}
                  className="w-full h-2.5 bg-orange-100 rounded-lg cursor-pointer accent-orange-600"
                />
                <p className="text-[11px] text-slate-500">
                  {isId
                    ? 'Pilih level tinggi jika Anda butuh ras kucing yang sabar, toleran, dan lembut terhadap anak kecil.'
                    : 'Choose a higher level if you need a patient, tolerant, and gentle cat breed around young children.'}
                </p>
              </div>
            </div>
          </div>

          {/* Form Actions */}
          <div className="pt-6 border-t border-orange-100 flex flex-col sm:flex-row items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => setPreferences(DEFAULT_PREFERENCES)}
              className="px-5 py-3 rounded-xl border border-slate-200 text-slate-600 hover:bg-orange-50 font-bold text-xs flex items-center gap-2 transition-colors w-full sm:w-auto justify-center"
            >
              <RotateCcw className="w-4 h-4" />
              {isId ? 'Reset Kuesioner' : 'Reset Questionnaire'}
            </button>

            <button
              type="submit"
              disabled={loading}
              className="px-8 py-4 rounded-2xl bg-gradient-to-r from-orange-500 via-amber-500 to-orange-600 hover:from-orange-600 hover:to-amber-600 text-white font-black text-sm shadow-lg shadow-orange-500/30 flex items-center justify-center gap-2.5 transition-all w-full sm:w-auto disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-white" />
                  <span>{isId ? `Menganalisis Kesesuaian ${breedCount} Ras...` : `Analyzing ${breedCount} Breeds Compatibility...`}</span>
                </>
              ) : (
                <>
                  <span>{isId ? 'Temukan Soulmate Kucing' : 'Find Your Cat Soulmate'}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>

        </form>
      )}

      {/* TAB 2: NATURAL LANGUAGE (AI) */}
      {activeTab === 'nl' && (
        <div className="bg-white/95 border-2 border-orange-200/80 rounded-3xl p-6 sm:p-10 shadow-xl shadow-orange-500/5 space-y-8">
          
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-100 text-orange-800 text-xs font-black">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              {isId ? 'Didukung Google Gemini AI' : 'Powered by Google Gemini AI'}
            </div>
            <h3 className="text-2xl font-black text-slate-900">
              {isId ? 'Curhatkan Kebutuhan & Gaya Hidupmu' : 'Tell Us About Your Needs & Lifestyle'}
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              {isId
                ? 'Tuliskan situasi tempat tinggal, kesibukan kantor, alergi bulu, atau sifat kucing impianmu. AI CatMatch akan membaca dan mengekstrak preferensimu secara instan.'
                : 'Describe your living situation, work schedule, fur allergies, or dream cat personality. CatMatch AI will read and extract your preferences instantly.'}
            </p>
          </div>

          <div className="space-y-3">
            <textarea
              rows={4}
              value={nlText}
              onChange={(e) => { setNlText(e.target.value); setParsedPrefs(null); }}
              placeholder={
                isId
                  ? 'Contoh: Aku tinggal di apartemen kecil dan kerja kantoran 9-5. Aku butuh kucing yang anteng, manis, ga banyak rontok bulunya, dan ga rewel kalau ditinggal kerja...'
                  : 'Example: I live in a small apartment and work 9-to-5. I want a calm, affectionate cat that sheds minimally and does well when left alone...'
              }
              className="w-full p-4 rounded-2xl border-2 border-orange-200 focus:border-orange-500 focus:ring-4 focus:ring-orange-100 outline-none text-sm text-slate-800 placeholder:text-slate-400 transition-all"
            />

            {/* Quick Example Suggestions */}
            <div className="space-y-1.5">
              <span className="text-xs font-bold text-slate-500 flex items-center gap-1">
                <Info className="w-3.5 h-3.5" />
                {isId ? 'Skenario Cepat:' : 'Quick Scenarios:'}
              </span>
              <div className="flex flex-wrap gap-2">
                {NL_EXAMPLES.map((ex, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => { setNlText(ex); setParsedPrefs(null); }}
                    className="text-xs px-3.5 py-1.5 rounded-xl bg-orange-50 hover:bg-orange-100 text-orange-800 font-semibold border border-orange-200/60 transition-colors text-left"
                  >
                    {i === 0 && (isId ? '🏢 Apartemen & Sibuk Kerja' : '🏢 Apartment & Busy Worker')}
                    {i === 1 && (isId ? '🏡 Keluarga & Ramah Anak' : '🏡 Family & Child-Friendly')}
                    {i === 2 && (isId ? '🚫 Sensitif Bulu Rontok' : '🚫 Sensitive to Shedding')}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Parsed Result Preview */}
          {parsedPrefs && (
            <div className="p-5 rounded-2xl bg-orange-50 border border-orange-300/80 space-y-3 animate-fade-in shadow-xs">
              <div className="flex items-center gap-2 text-orange-900 font-black text-sm">
                <CheckCircle2 className="w-4 h-4 text-orange-600" />
                <span>{isId ? 'AI Berhasil Memahami Kebutuhanmu:' : 'AI Extracted Your Preferences:'}</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                <div className="bg-white p-2.5 rounded-xl border border-orange-200">
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">{isId ? 'Hunian:' : 'Living:'}</span>
                  <strong className="text-slate-800">
                    {isId
                      ? ({ apartment: 'Apartemen / Kost', house_small: 'Rumah Standar', house_large: 'Rumah Luas' }[parsedPrefs.living_environment] || parsedPrefs.living_environment)
                      : ({ apartment: 'Apartment', house_small: 'Standard House', house_large: 'Large House' }[parsedPrefs.living_environment] || parsedPrefs.living_environment)}
                  </strong>
                </div>
                <div className="bg-white p-2.5 rounded-xl border border-orange-200">
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">{isId ? 'Aktivitas:' : 'Activity:'}</span>
                  <strong className="text-slate-800">{parsedPrefs.activity_level}/5</strong>
                </div>
                <div className="bg-white p-2.5 rounded-xl border border-orange-200">
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">{isId ? 'Kasih Sayang:' : 'Affection:'}</span>
                  <strong className="text-slate-800">{parsedPrefs.affection_preference}/5</strong>
                </div>
                <div className="bg-white p-2.5 rounded-xl border border-orange-200">
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Grooming:</span>
                  <strong className="text-slate-800">{parsedPrefs.grooming_preference}/5</strong>
                </div>
              </div>
            </div>
          )}

          {/* NL Actions */}
          <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-4 border-t border-orange-100">
            <button
              type="button"
              disabled={parsing || !nlText.trim()}
              onClick={handleParseNL}
              className="px-5 py-3 rounded-xl border-2 border-orange-500 text-orange-800 hover:bg-orange-50 font-bold text-xs flex items-center justify-center gap-2 transition-all w-full sm:w-auto disabled:opacity-40"
            >
              {parsing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-orange-600" />
                  <span>{isId ? 'Menganalisis...' : 'Analyzing...'}</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  <span>{isId ? 'Ekstrak Profil AI' : 'Extract AI Profile'}</span>
                </>
              )}
            </button>

            <button
              type="button"
              disabled={loading || !nlText.trim()}
              onClick={handleNLSubmit}
              className="px-8 py-3.5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-black text-sm shadow-md shadow-orange-500/25 flex items-center justify-center gap-2 transition-all w-full sm:w-auto disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-white" />
                  <span>{isId ? 'Mencari Ras Terbaik...' : 'Finding Best Breeds...'}</span>
                </>
              ) : (
                <>
                  <span>{isId ? 'Match Sekarang' : 'Match Now'}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>

        </div>
      )}

    </div>
  );
};
