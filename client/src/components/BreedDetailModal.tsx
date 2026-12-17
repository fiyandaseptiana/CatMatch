import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { 
  X, MapPin, Sparkles, Activity, Heart, Scissors, Volume2, 
  ShieldCheck, Baby, Calendar, Scale, Dog, Home, Brain, 
  Wind, Award, Info
} from 'lucide-react';
import { Breed } from '../types';
import {
  getIndonesianDescription,
  getIndonesianHistory,
  translateBreedGroup,
  translateOrigin,
  translateTemperament,
} from '../utils/breedTranslations';
import { useLanguage } from '../context/LanguageContext';

interface BreedDetailModalProps {
  breed: Breed | null;
  onClose: () => void;
}

export const BreedDetailModal: React.FC<BreedDetailModalProps> = ({ breed, onClose }) => {
  const { lang } = useLanguage();
  const isEn = lang === 'en';
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (breed) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [breed, onClose]);

  if (!breed) return null;

  const s = (breed as any).scores || {};
  const rawSize = (breed.size_category || s.size_category || 'medium').toLowerCase();
  const sizeLabelMap: Record<string, string> = isEn
    ? { small: 'Small', medium: 'Medium', large: 'Large' }
    : { small: 'Kecil', medium: 'Sedang', large: 'Besar' };
  const formattedSize = sizeLabelMap[rawSize] || rawSize;

  const temperamentList = (breed.temperament || '')
    .split(',')
    .map((t) => translateTemperament(t, isEn))
    .filter(Boolean);

  const getTraitBadge = (val: number | undefined) => {
    const v = val ?? 3;
    if (v >= 5) return { text: isEn ? 'Very High (5/5)' : 'Sangat Tinggi (5/5)', color: 'text-orange-700 bg-orange-100/90 border-orange-200' };
    if (v === 4) return { text: isEn ? 'High (4/5)' : 'Tinggi (4/5)', color: 'text-amber-700 bg-amber-100/80 border-amber-200' };
    if (v === 3) return { text: isEn ? 'Medium (3/5)' : 'Sedang (3/5)', color: 'text-slate-700 bg-slate-100 border-slate-200' };
    if (v === 2) return { text: isEn ? 'Low (2/5)' : 'Rendah (2/5)', color: 'text-sky-700 bg-sky-100/80 border-sky-200' };
    return { text: isEn ? 'Very Low (1/5)' : 'Sangat Rendah (1/5)', color: 'text-teal-700 bg-teal-100/80 border-teal-200' };
  };

  const traits = [
    { label: isEn ? 'Energy Level' : 'Tingkat Energi', val: breed.energy ?? s.energy ?? 3, icon: <Activity className="w-4 h-4 text-orange-500" />, desc: isEn ? 'Activity and playfulness needs' : 'Kebutuhan aktivitas dan bermain' },
    { label: isEn ? 'Affection Level' : 'Tingkat Kasih Sayang', val: breed.affection ?? s.affection ?? 4, icon: <Heart className="w-4 h-4 text-rose-500" />, desc: isEn ? 'How cuddly & affectionate' : 'Seberapa manja & suka dipeluk' },
    { label: isEn ? 'Coat Grooming' : 'Perawatan Bulu (Grooming)', val: breed.grooming ?? s.grooming ?? 2, icon: <Scissors className="w-4 h-4 text-amber-500" />, desc: isEn ? 'Brushing and coat care needs' : 'Kebutuhan sisir dan grooming' },
    { label: isEn ? 'Shedding Level' : 'Rontok Bulu (Shedding)', val: breed.shedding ?? s.shedding ?? 2, icon: <Wind className="w-4 h-4 text-orange-500" />, desc: isEn ? 'Intensity of hair shedding' : 'Intensitas bulu yang tanggal' },
    { label: isEn ? 'Social Needs' : 'Kebutuhan Sosial', val: breed.social ?? s.social ?? 3, icon: <Sparkles className="w-4 h-4 text-indigo-500" />, desc: isEn ? 'Interaction & companionship needs' : 'Kebutuhan interaksi & teman' },
    { label: isEn ? 'Vocalisation' : 'Vokalisasi (Suara)', val: breed.vocalisation ?? s.vocalisation ?? 2, icon: <Volume2 className="w-4 h-4 text-sky-500" />, desc: isEn ? 'Tendency to meow / vocalize' : 'Kebiasaan bersuara / mengeong' },
    { label: isEn ? 'Intelligence' : 'Tingkat Kecerdasan', val: breed.intelligence ?? s.intelligence ?? 4, icon: <Brain className="w-4 h-4 text-purple-500" />, desc: isEn ? 'Trainability and cleverness' : 'Kemudahan dilatih dan kepintaran' },
    { label: isEn ? 'Indoor Suitability' : 'Kesesuaian Indoor', val: breed.indoor_suitability ?? s.indoor_suitability ?? 4, icon: <Home className="w-4 h-4 text-emerald-500" />, desc: isEn ? 'Comfort living indoors' : 'Kenyamanan tinggal di dalam ruangan' },
    { label: isEn ? 'Child Friendly' : 'Ramah Anak & Keluarga', val: breed.child_friendly ?? s.child_friendly ?? 4, icon: <Baby className="w-4 h-4 text-pink-500" />, desc: isEn ? 'Patience around young children' : 'Kesabaran terhadap anak kecil' },
    { label: isEn ? 'Dog Friendly' : 'Bersahabat dengan Anjing', val: breed.dog_friendly ?? s.dog_friendly ?? 3, icon: <Dog className="w-4 h-4 text-blue-500" />, desc: isEn ? 'Compatibility with other pets' : 'Kecocokan hidup bersama hewan lain' },
  ];

  return createPortal(
    <div 
      className="fixed inset-0 z-[9999] flex items-end sm:items-center justify-center bg-slate-900/40 backdrop-blur-sm animate-fade-in sm:p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div 
        className="bg-white w-full sm:max-w-2xl lg:max-w-3xl rounded-t-3xl sm:rounded-3xl shadow-2xl shadow-orange-500/20 border border-orange-200/90 overflow-hidden max-h-[92vh] sm:max-h-[88vh] flex flex-col transform transition-all animate-slide-up sm:animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Clean, Symmetrical & Level Top Header Bar */}
        <div className="px-5 sm:px-8 py-4 sm:py-5 border-b border-orange-100 flex items-center justify-between gap-4 bg-white shrink-0">
          <div className="flex items-center gap-3 flex-wrap">
            <h2 className="text-xl sm:text-3xl font-black text-slate-900 tracking-tight">
              {breed.name}
            </h2>
            <div className="flex items-center gap-1.5 flex-wrap">
              {breed.breed_group && (
                <span className="px-2.5 py-0.5 rounded-full text-xs font-black bg-gradient-to-r from-orange-500 to-amber-500 text-white border border-orange-300 shadow-2xs flex items-center gap-1">
                  <Award className="w-3 h-3 text-white fill-white" />
                  {translateBreedGroup(breed.breed_group, isEn)}
                </span>
              )}
              {breed.origin && (
                <span className="flex items-center gap-1 text-xs font-bold text-orange-900 bg-orange-100/80 px-2.5 py-0.5 rounded-full border border-orange-200">
                  <MapPin className="w-3.5 h-3.5 text-orange-600 shrink-0" />
                  {translateOrigin(breed.origin, isEn)}
                </span>
              )}
            </div>
          </div>

          {/* Level Close Button */}
          <button
            onClick={onClose}
            aria-label="Tutup"
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-orange-50 hover:bg-orange-100 text-slate-700 hover:text-orange-700 flex items-center justify-center transition-all duration-200 shrink-0 border border-orange-200/80 hover:scale-105 active:scale-95 shadow-2xs"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body Content */}
        <div className="p-4 sm:p-6 lg:p-8 space-y-6 overflow-y-auto flex-1 overscroll-contain">
          
          {/* Framed Photo Showcase (Clean, no text clutter on top of cat) */}
          <div className="space-y-2">
            <div className="relative rounded-2xl overflow-hidden aspect-16/9 bg-orange-50 border border-orange-200/90 shadow-md group">
              <img
                src={breed.image_url || 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=800&auto=format&fit=crop&q=80'}
                alt={breed.name}
                onError={(e) => {
                  e.currentTarget.src = 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=800&auto=format&fit=crop&q=80';
                }}
                className="w-full h-full object-cover object-top group-hover:scale-102 transition-transform duration-500"
              />
            </div>
            {temperamentList.length > 0 && (
              <p className="text-xs sm:text-sm text-slate-500 font-medium px-1 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                <span>{temperamentList.join(' • ')}</span>
              </p>
            )}
          </div>

          {/* Key Specs Card Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
            <div className="bg-orange-50/70 border border-orange-200/80 rounded-2xl p-3 text-center shadow-2xs">
              <div className="flex justify-center text-orange-600 mb-1"><Calendar className="w-4 h-4" /></div>
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">{isEn ? 'Life Span' : 'Masa Hidup'}</p>
              <p className="text-xs sm:text-sm font-black text-slate-900 mt-0.5">{breed.life_span || '12-15'} {isEn ? 'years' : 'tahun'}</p>
            </div>

            <div className="bg-orange-50/70 border border-orange-200/80 rounded-2xl p-3 text-center shadow-2xs">
              <div className="flex justify-center text-orange-600 mb-1"><Scale className="w-4 h-4" /></div>
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">{isEn ? 'Average Weight' : 'Bobot Rata-rata'}</p>
              <p className="text-xs sm:text-sm font-black text-slate-900 mt-0.5">{breed.weight_metric ? `${breed.weight_metric} kg` : '3.5 - 6 kg'}</p>
            </div>

            <div className="bg-orange-50/70 border border-orange-200/80 rounded-2xl p-3 text-center shadow-2xs">
              <div className="flex justify-center text-orange-600 mb-1"><Home className="w-4 h-4" /></div>
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">{isEn ? 'Size' : 'Ukuran'}</p>
              <p className="text-xs sm:text-sm font-black text-slate-900 mt-0.5">{formattedSize}</p>
            </div>

            <div className="bg-orange-50/70 border border-orange-200/80 rounded-2xl p-3 text-center shadow-2xs">
              <div className="flex justify-center text-orange-600 mb-1"><ShieldCheck className="w-4 h-4" /></div>
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">{isEn ? 'Indoor Fit' : 'Kesesuaian Indoor'}</p>
              <p className="text-xs sm:text-sm font-black text-slate-900 mt-0.5">
                {(breed.indoor_suitability ?? s.indoor_suitability ?? 4) >= 4
                  ? (isEn ? 'Very Suitable' : 'Sangat Cocok')
                  : (isEn ? 'Suitable' : 'Cukup Cocok')}
              </p>
            </div>
          </div>

          {/* Quick Highlight Compatibility Badges */}
          <div className="flex flex-wrap gap-2 pt-1">
            {(breed.indoor_suitability ?? s.indoor_suitability ?? 4) >= 3 && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-800 text-xs font-bold border border-emerald-200 shadow-2xs">
                <Home className="w-3.5 h-3.5 text-emerald-600" />
                {isEn ? 'Apartment Friendly' : 'Cocok untuk Apartemen/Kost'}
              </span>
            )}
            {(breed.child_friendly ?? s.child_friendly ?? 4) >= 4 && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-pink-50 text-pink-800 text-xs font-bold border border-pink-200 shadow-2xs">
                <Baby className="w-3.5 h-3.5 text-pink-600" />
                {isEn ? 'Very Child Friendly' : 'Sangat Ramah Anak'}
              </span>
            )}
            {(breed.dog_friendly ?? s.dog_friendly ?? 3) >= 3 && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-50 text-blue-800 text-xs font-bold border border-blue-200 shadow-2xs">
                <Dog className="w-3.5 h-3.5 text-blue-600" />
                {isEn ? 'Dog Friendly' : 'Akur dengan Anjing'}
              </span>
            )}
            {(breed.grooming ?? s.grooming ?? 2) <= 2 && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 text-amber-800 text-xs font-bold border border-amber-200 shadow-2xs">
                <Scissors className="w-3.5 h-3.5 text-amber-600" />
                {isEn ? 'Easy & Low Grooming' : 'Perawatan Mudah & Rendah'}
              </span>
            )}
          </div>

          {/* Description Section */}
          {(breed.description || getIndonesianDescription(breed)) && (
            <div className="bg-gradient-to-br from-orange-50/50 via-amber-50/30 to-white p-4 sm:p-5 rounded-2xl border border-orange-200/80 shadow-2xs space-y-2">
              <h3 className="text-xs font-black uppercase tracking-wider text-orange-900 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-orange-500" />
                {isEn ? 'Character Profile & Description' : 'Profil Karakter & Deskripsi'}
              </h3>
              <p className="text-xs sm:text-sm leading-relaxed text-slate-700 font-normal">
                {isEn ? (breed.description || getIndonesianDescription(breed)) : getIndonesianDescription(breed)}
              </p>
            </div>
          )}

          {/* Temperament Tags */}
          {temperamentList.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-xs font-black uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                <Info className="w-3.5 h-3.5 text-orange-500" />
                {isEn ? 'Official Temperament & Traits' : 'Sifat & Temperamen Resmi'}
              </h3>
              <div className="flex flex-wrap gap-2">
                {temperamentList.map((t, idx) => (
                  <span
                    key={idx}
                    className="px-3 py-1.5 rounded-xl text-xs font-bold bg-orange-100/70 hover:bg-orange-200/80 text-orange-950 border border-orange-200 transition-colors shadow-2xs"
                  >
                    🐾 {t}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Trait Matrix with Progress Bars */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-black uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                <Activity className="w-4 h-4 text-orange-500" />
                {isEn ? 'Characteristics & Daily Needs' : 'Karakteristik & Kebutuhan Harian'}
              </h3>
              <span className="text-[11px] text-slate-400 font-medium hidden sm:inline">
                {isEn ? 'Scale 1 - 5' : 'Skala 1 - 5'}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {traits.map((trait, i) => {
                const badge = getTraitBadge(trait.val);
                const clamped = Math.max(1, Math.min(5, Math.round(trait.val)));
                return (
                  <div 
                    key={i}
                    className="bg-white p-3.5 rounded-2xl border border-orange-100 shadow-2xs hover:border-orange-300 transition-colors space-y-2"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-extrabold text-slate-800 flex items-center gap-2">
                        {trait.icon}
                        {trait.label}
                      </span>
                      <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-md border ${badge.color}`}>
                        {badge.text}
                      </span>
                    </div>

                    {/* Visual 5-block meter */}
                    <div className="grid grid-cols-5 gap-1.5">
                      {[1, 2, 3, 4, 5].map((step) => (
                        <div
                          key={step}
                          className={`h-2 rounded-full transition-all duration-300 ${
                            step <= clamped
                              ? 'bg-gradient-to-r from-orange-500 to-amber-400 shadow-2xs shadow-orange-500/30'
                              : 'bg-slate-100'
                          }`}
                        />
                      ))}
                    </div>

                    <p className="text-[10px] text-slate-400">{trait.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* History / Origin Story */}
          {breed.history && (
            <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1.5">
              <h3 className="text-xs font-black uppercase tracking-wider text-slate-600">
                {isEn ? 'Breed History & Origin' : 'Sejarah & Asal Usul Ras'}
              </h3>
              <p className="text-xs leading-relaxed text-slate-600">
                {isEn ? breed.history : getIndonesianHistory(breed)}
              </p>
            </div>
          )}

        </div>

        {/* Modal Footer */}
        <div className="p-3 sm:p-4 bg-orange-50/80 border-t border-orange-200/70 flex items-center justify-end gap-3 shrink-0">
          <button
            onClick={onClose}
            className="w-full sm:w-auto px-7 py-2.5 rounded-xl text-xs font-black bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white shadow-md shadow-orange-500/25 transition-all duration-200"
          >
            {isEn ? 'Close' : 'Tutup'}
          </button>
        </div>

      </div>
    </div>,
    document.body
  );
};
