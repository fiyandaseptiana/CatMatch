import React, { useState } from 'react';
import { 
  Trophy, Sparkles, CheckCircle2, MapPin, 
  Eye, RotateCcw, ArrowLeft, ExternalLink, Zap
} from 'lucide-react';
import { RecommendationResponse, RecommendationBreedResult, UserPreferences, Breed } from '../types';
import { BreedDetailModal } from '../components/BreedDetailModal';
import { PercentageBar } from '../components/ScoreBar';
import { useLanguage } from '../context/LanguageContext';
import {
  translateBreedGroup,
  translateOrigin,
  translateTemperament,
} from '../utils/breedTranslations';

interface ResultPageProps {
  data: RecommendationResponse | null;
  onBackToForm: () => void;
}

function getLocalizedExplanation(
  breed: RecommendationBreedResult,
  prefs: UserPreferences | undefined,
  isEn: boolean
): string {
  const scores = breed.scores || ({} as any);
  const energy = scores.energy ?? breed.energy ?? 3;
  const affection = scores.affection ?? breed.affection ?? 3;
  const grooming = scores.grooming ?? breed.grooming ?? 2;

  if (isEn) {
    const envPhrase =
      prefs?.living_environment === 'apartment'
        ? 'an apartment or indoor living space'
        : prefs?.living_environment === 'house_large'
        ? 'a spacious house with plenty of room to explore'
        : 'a standard home environment';

    const actPhrase =
      energy <= 2
        ? 'calm and relaxed energy level'
        : energy >= 4
        ? 'lively and playful spirit'
        : 'well-balanced daily activity level';

    const affPhrase =
      affection >= 4
        ? 'affectionate and loving nature'
        : affection <= 2
        ? 'independent and composed character'
        : 'warm yet balanced companionship';

    const groomPhrase =
      grooming <= 2
        ? 'low-maintenance coat care'
        : grooming >= 4
        ? 'luxurious coat profile'
        : 'manageable grooming routine';

    const tempTraits = (breed.temperament || '')
      .split(',')
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean)
      .slice(0, 3)
      .join(', ');

    return `${breed.name} achieves a ${breed.score_percent}% compatibility score with your preferences, featuring ${
      tempTraits ? `a ${tempTraits} temperament` : 'a harmonious personality'
    } that fits ${envPhrase}. Its ${actPhrase}, ${affPhrase}, and ${groomPhrase} align closely with your ideal daily routine.`;
  }

  // Bahasa Indonesia mode
  if (
    breed.explanation &&
    !breed.explanation.includes('memperoleh skor kecocokan')
  ) {
    return breed.explanation;
  }

  const envId =
    prefs?.living_environment === 'apartment'
      ? 'hunian apartemen atau ruang indoor'
      : prefs?.living_environment === 'house_large'
      ? 'rumah luas dengan area bermain'
      : 'hunian rumah standar';

  const actId =
    energy <= 2
      ? 'tingkat aktivitas yang tenang dan santai'
      : energy >= 4
      ? 'karakter yang aktif dan gemar bermain'
      : 'tingkat aktivitas harian yang seimbang';

  const affId =
    affection >= 4
      ? 'sifat yang sangat penyayang serta manja'
      : affection <= 2
      ? 'karakter yang mandiri dan kalem'
      : 'kebutuhan afeksi yang hangat dan bersahabat';

  const groomId =
    grooming <= 2
      ? 'perawatan bulu yang praktis'
      : 'kebutuhan perawatan bulu yang sesuai preferensi Anda';

  return `${breed.name} memperoleh skor kecocokan ${breed.score_percent}% karena memiliki ${actId}, ${affId}, serta ${groomId} yang sangat serasi untuk ${envId}.`;
}

const BREAKDOWN_LABELS: Record<string, { id: string; en: string }> = {
  energy_level:    { id: 'Tingkat Aktivitas', en: 'Activity Level' },
  affection_level: { id: 'Kasih Sayang', en: 'Affection Level' },
  grooming:        { id: 'Perawatan Bulu', en: 'Grooming' },
  shedding:        { id: 'Toleransi Rontok', en: 'Shedding Tolerance' },
  social_needs:    { id: 'Kebutuhan Sosial', en: 'Social Needs' },
  vocalisation:    { id: 'Toleransi Suara', en: 'Vocalisation' },
  adaptability:    { id: 'Hunian Indoor', en: 'Indoor Suitability' },
  child_friendly:  { id: 'Ramah Anak', en: 'Child Friendly' },
  dog_friendly:    { id: 'Ramah Anjing', en: 'Dog Friendly' },
  size:            { id: 'Ukuran Kucing', en: 'Cat Size' },
};

function getLocalizedFactors(
  breed: RecommendationBreedResult,
  isEn: boolean
): string[] {
  const scores = breed.scores || ({} as any);
  const energy = scores.energy ?? breed.energy ?? 3;
  const affection = scores.affection ?? breed.affection ?? 3;
  const grooming = scores.grooming ?? breed.grooming ?? 2;
  const shedding = scores.shedding ?? breed.shedding ?? 2;
  const sizeCat = (scores.size_category || breed.size_category || 'medium').toLowerCase();

  if (isEn) {
    const bdEntries = Object.entries(breed.breakdown || {});
    if (bdEntries.length > 0) {
      return bdEntries
        .sort((a, b) => (b[1].match * (b[1].weight || 1)) - (a[1].match * (a[1].weight || 1)))
        .slice(0, 4)
        .map(([key, val]) => {
          const label = BREAKDOWN_LABELS[key]?.en || key;
          if (val.match >= 75) return `✓ ${label} fits closely (${val.match}%)`;
          if (val.match >= 50) return `✓ ${label} fits moderately (${val.match}%)`;
          return `△ ${label} lower match (${val.match}%)`;
        });
    }

    const sizeLabel =
      sizeCat === 'small' ? 'Small' : sizeCat === 'large' ? 'Large' : 'Medium';
    const temp = (breed.temperament || 'Affectionate, Calm')
      .split(',')
      .slice(0, 3)
      .map((s) => s.trim())
      .join(', ');

    return [
      `Temperament: ${temp}`,
      `Activity (${energy}/5) & Affection (${affection}/5) match your lifestyle`,
      `Grooming (${grooming}/5) & Shedding (${shedding}/5) fit your care routine`,
      `Origin: ${breed.origin || 'International'} • Size: ${sizeLabel}`,
    ];
  }

  // Bahasa Indonesia
  if (breed.matching_factors && breed.matching_factors.length > 0) {
    return breed.matching_factors.map((f) => {
      if (f.includes('Breed group: Tidak diketahui')) {
        return `Perawatan (${grooming}/5) & Rontok Bulu (${shedding}/5) sesuai preferensi`;
      }
      if (f.includes('Asal: Tidak diketahui')) {
        return `Tingkat Aktivitas (${energy}/5) & Afeksi (${affection}/5) serasi`;
      }
      return f;
    });
  }

  const sizeLabelId =
    sizeCat === 'small' ? 'Kecil' : sizeCat === 'large' ? 'Besar' : 'Sedang';
  return [
    `Temperamen: ${(breed.temperament || '').split(',').slice(0, 3).map((t) => translateTemperament(t, false)).join(', ')}`,
    `Aktivitas (${energy}/5) & Kasih Sayang (${affection}/5) sesuai gaya hidup`,
    `Asal: ${translateOrigin(breed.origin, false)} • Ukuran: ${sizeLabelId}`,
  ];
}

export const ResultPage: React.FC<ResultPageProps> = ({ data, onBackToForm }) => {
  const { lang } = useLanguage();
  const isEn = lang === 'en';
  const [selectedBreed, setSelectedBreed] = useState<Breed | null>(null);

  if (!data || !data.results || data.results.length === 0) {
    return (
      <div className="max-w-xl mx-auto py-20 text-center space-y-5">
        <div className="text-7xl mb-2 animate-bounce">😿</div>
        <h2 className="text-3xl font-black text-slate-900">
          {isEn ? 'No CatMatch Results Yet' : 'Belum Ada Hasil CatMatch'}
        </h2>
        <p className="text-slate-600 text-sm">
          {isEn
            ? 'Fill out the preference questionnaire or tell us about your lifestyle first to find your cat soulmate!'
            : 'Ayo isi kuesioner preferensi atau ceritakan gaya hidupmu terlebih dahulu untuk menemukan soulmate kucingmu!'}
        </p>
        <button
          onClick={onBackToForm}
          className="px-8 py-3.5 rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 text-stone-950 font-black text-sm shadow-md shadow-orange-500/30 hover:shadow-glow-orange transition-all inline-flex items-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{isEn ? 'Start Matching Now' : 'Mulai Match Sekarang'}</span>
        </button>
      </div>
    );
  }

  const topMatch = data.results[0];
  const alternatives = data.results.slice(1);

  return (
    <div className="max-w-6xl mx-auto py-8 space-y-12">
      
      {/* Top Header Controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-orange-200">
        <div>
          <button
            onClick={onBackToForm}
            className="text-xs font-bold text-orange-700 hover:text-orange-900 flex items-center gap-1.5 transition-colors mb-1.5"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{isEn ? 'Back to Preferences' : 'Kembali Ubah Preferensi'}</span>
          </button>
          <h1 className="text-2xl sm:text-4xl font-black text-slate-950 tracking-tight flex items-center gap-3">
            <span>{isEn ? 'CatMatch Results' : 'Hasil CatMatch'}</span>
          </h1>
        </div>

        <button
          onClick={onBackToForm}
          className="w-full sm:w-auto justify-center px-5 py-2.5 rounded-xl border border-orange-200 bg-white hover:bg-orange-50 text-orange-800 text-xs font-bold flex items-center gap-2 shadow-xs transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5 text-orange-600" />
          <span>{isEn ? 'Try Other Criteria' : 'Coba Kriteria Lain'}</span>
        </button>
      </div>

      {/* TOP MATCH HERO CARD */}
      <div className="relative bg-gradient-to-br from-white via-orange-50/40 to-amber-50/50 dark:from-stone-900 dark:via-stone-900 dark:to-orange-950/60 border-2 border-orange-400 dark:border-orange-500/50 rounded-3xl p-4 sm:p-10 shadow-xl shadow-orange-500/15 overflow-hidden">
        
        {/* Tiger Pattern Accent Layer */}
        <div className="absolute inset-0 tiger-pattern-accent opacity-35 pointer-events-none" />

        {/* Glow accent */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-orange-400/20 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none" />

        <div className="relative z-10 space-y-7">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-8 items-start">
            
            {/* Left: Image, Quick Stats & Temperament */}
            <div className="lg:col-span-5 space-y-4">
              <div className="relative rounded-2xl overflow-hidden aspect-4/3 bg-orange-100 shadow-md border border-orange-200/80 group">
                <img
                  src={topMatch.image_url || 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=800&auto=format&fit=crop&q=80'}
                  alt={topMatch.name}
                  onError={(e) => {
                    e.currentTarget.src = 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=800&auto=format&fit=crop&q=80';
                  }}
                  className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                />

                {/* Bright Warm Score Badge */}
                <div className="absolute top-3 left-3 bg-white/95 text-slate-900 backdrop-blur-md px-4 py-2.5 rounded-2xl shadow-lg border border-orange-300 flex items-center gap-2.5">
                  <Trophy className="w-5 h-5 text-amber-500" />
                  <div>
                    <p className="text-[10px] uppercase font-black tracking-wider text-orange-600">
                      {isEn ? 'Match Rate' : 'Tingkat Kecocokan'}
                    </p>
                    <p className="text-2xl font-black leading-none text-slate-900">{topMatch.score_percent}%</p>
                  </div>
                </div>
              </div>

              {/* Quick badges under image */}
              <div className="grid grid-cols-3 gap-2.5 text-center text-xs">
                <div className="p-2.5 rounded-2xl bg-white border border-orange-200 shadow-xs">
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">{isEn ? 'Coat Type' : 'Tipe Bulu'}</span>
                  <strong className="text-slate-800 text-[11px] truncate block">{translateBreedGroup(topMatch.breed_group, isEn)}</strong>
                </div>
                <div className="p-2.5 rounded-2xl bg-white border border-orange-200 shadow-xs">
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">{isEn ? 'Size' : 'Ukuran'}</span>
                  <strong className="text-slate-800 text-[11px] capitalize">
                    {(isEn
                      ? ({ small: 'Small', medium: 'Medium', large: 'Large' } as Record<string, string>)
                      : ({ small: 'Kecil', medium: 'Sedang', large: 'Besar' } as Record<string, string>)
                    )[(topMatch.scores?.size_category || (topMatch as any).size_category || 'medium').toLowerCase()] || topMatch.scores?.size_category}
                  </strong>
                </div>
                <div className="p-2.5 rounded-2xl bg-white border border-orange-200 shadow-xs">
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">{isEn ? 'Life Span' : 'Masa Hidup'}</span>
                  <strong className="text-slate-800 text-[11px]">{topMatch.life_span || '12-15'} {isEn ? 'yrs' : 'thn'}</strong>
                </div>
              </div>

              {/* Temperament Pills */}
              <div className="flex flex-wrap gap-2 pt-0.5">
                {(topMatch.temperament || '')
                  .split(',')
                  .filter((t) => t.trim())
                  .slice(0, 5)
                  .map((t, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1 rounded-xl text-xs font-bold bg-orange-100/80 text-orange-900 border border-orange-200 shadow-xs"
                    >
                      🐾 {translateTemperament(t, isEn)}
                    </span>
                  ))}
              </div>
            </div>

            {/* Right: Info, AI Story, Factors & CTA */}
            <div className="lg:col-span-7 space-y-5">
              
              <div>
                <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-orange-600 to-amber-600 text-white text-xs font-black uppercase tracking-wider mb-2.5 shadow-md shadow-orange-500/30">
                  <Zap className="w-3.5 h-3.5 fill-white" />
                  {isEn ? '#1 Top Soulmate' : 'Soulmate Peringkat #1'}
                </div>
                
                <h2 className="text-3xl sm:text-5xl font-black text-slate-950 tracking-tight">
                  {topMatch.name}
                </h2>
                
                <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 font-medium mt-1.5">
                  {topMatch.origin && (
                    <span className="flex items-center gap-1 text-orange-800">
                      <MapPin className="w-3.5 h-3.5 text-orange-600" />
                      {isEn ? 'Origin:' : 'Asal:'} {translateOrigin(topMatch.origin, isEn)}
                    </span>
                  )}
                  <span>•</span>
                  <span>{isEn ? 'Weight:' : 'Bobot:'} {topMatch.weight_metric ? `${topMatch.weight_metric} kg` : '4-6 kg'}</span>
                </div>
              </div>

              {/* AI Explanation Box */}
              <div className="p-5 rounded-2xl bg-white border-2 border-orange-200/80 shadow-sm space-y-2">
                <div className="flex items-center gap-2 text-orange-800 font-black text-xs">
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  <span>{isEn ? 'Why This Breed Fits You Best:' : 'Mengapa Ras Ini Sangat Cocok untukmu:'}</span>
                </div>
                <p className="text-sm text-slate-700 leading-relaxed font-normal italic">
                  "{getLocalizedExplanation(topMatch, data.preferences, isEn)}"
                </p>
              </div>

              {/* Key Match Factors Checklist */}
              <div className="space-y-2.5">
                <h4 className="text-xs font-black text-slate-400 uppercase tracking-wider">
                  {isEn ? 'Key Matching Factors' : 'Faktor Kesesuaian Utama'}
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {getLocalizedFactors(topMatch, isEn).map((factor, idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-2.5 p-3 rounded-xl bg-white border border-orange-100 text-xs font-bold text-slate-800 shadow-xs leading-snug"
                    >
                      <CheckCircle2 className="w-4 h-4 text-orange-600 shrink-0" />
                      <span>{factor.replace(/^[✓△•\-]\s*/, '')}</span>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </div>

          {/* Full-width Attribute Compatibility Breakdown */}
          {topMatch.breakdown && Object.keys(topMatch.breakdown).length > 0 && (
            <div className="p-5 sm:p-6 rounded-2xl bg-white/95 border border-orange-200/80 shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-orange-100">
                <h4 className="text-xs font-black text-slate-500 uppercase tracking-wider">
                  {isEn ? 'Compatibility Breakdown' : 'Rincian Skor Kecocokan'}
                </h4>
                <span className="text-xs font-extrabold text-orange-700 bg-orange-50 px-3 py-1 rounded-full border border-orange-200">
                  {topMatch.score_percent}% Total
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-4">
                {Object.entries(topMatch.breakdown)
                  .sort((a, b) => b[1].weight - a[1].weight)
                  .map(([key, item]) => {
                    const labelText = isEn
                      ? (BREAKDOWN_LABELS[key]?.en || key)
                      : (BREAKDOWN_LABELS[key]?.id || key);
                    return (
                      <div key={key} className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-bold text-slate-800 truncate">{labelText}</span>
                          <span className="font-extrabold text-orange-700 shrink-0">{item.match}%</span>
                        </div>
                        <div className="h-2 w-full bg-orange-100/70 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${
                              item.match >= 75
                                ? 'bg-gradient-to-r from-orange-500 to-amber-400'
                                : 'bg-gradient-to-r from-amber-500 to-yellow-400'
                            }`}
                            style={{ width: `${Math.min(100, Math.max(0, item.match))}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          )}

          {/* Action button below Compatibility Breakdown */}
          <div className="flex justify-center pt-1">
            <button
              onClick={() => setSelectedBreed(topMatch)}
              className="w-full sm:w-auto justify-center px-8 py-3.5 rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-black text-sm shadow-md shadow-orange-500/25 flex items-center gap-2 transition-all hover:-translate-y-0.5"
            >
              <Eye className="w-4 h-4" />
              <span>{isEn ? `View Full Profile of ${topMatch.name}` : `Lihat Profil Lengkap ${topMatch.name}`}</span>
            </button>
          </div>
        </div>
      </div>

      {/* ALTERNATIVE RECOMMENDATIONS */}
      {alternatives.length > 0 && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-2xl font-black text-slate-900">
                {isEn ? 'Best Alternative Picks' : 'Pilihan Alternatif Terbaik'}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {isEn
                  ? 'These breeds also have a very high compatibility rate with your lifestyle.'
                  : 'Ras-ras berikut juga memiliki persentase keserasian yang sangat tinggi dengan gayamu.'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {alternatives.map((breed, index) => {
              const rank = index + 2;
              return (
                <div
                  key={breed.breed_id}
                  onClick={() => setSelectedBreed(breed)}
                  className="group bg-white rounded-3xl border border-orange-200/90 hover:border-orange-500 shadow-card hover:shadow-glow-orange hover:-translate-y-1 transition-all duration-300 cursor-pointer overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    {/* Thumbnail */}
                    <div className="relative h-48 bg-orange-50 overflow-hidden">
                      <img
                        src={breed.image_url || 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=800&auto=format&fit=crop&q=80'}
                        alt={breed.name}
                        onError={(e) => {
                          e.currentTarget.src = 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=800&auto=format&fit=crop&q=80';
                        }}
                        className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                      />
                      
                      {/* Rank tag */}
                      <div className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-xl bg-white/90 backdrop-blur-md text-orange-800 font-black text-xs border border-orange-200 shadow-xs">
                        #{rank}
                      </div>

                      {/* Score badge */}
                      <div className="absolute bottom-2.5 right-2.5 px-3 py-1 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 text-white backdrop-blur-md font-black text-xs shadow-md">
                        {breed.score_percent}% {isEn ? 'Match' : 'Cocok'}
                      </div>
                    </div>

                    {/* Content */}
                    <div className="p-4 space-y-3">
                      <div>
                        <h4 className="font-extrabold text-slate-900 group-hover:text-orange-700 transition-colors text-base truncate">
                          {breed.name}
                        </h4>
                        <p className="text-xs text-slate-500 truncate mt-0.5">
                          📍 {translateOrigin(breed.origin, isEn)}
                        </p>
                      </div>

                      {/* Mini stats */}
                      <div className="space-y-1.5 pt-1 text-xs">
                        <PercentageBar label={isEn ? 'Activity' : 'Aktivitas'} percentage={Math.round((breed.scores.energy / 5) * 100)} color="orange" />
                        <PercentageBar label={isEn ? 'Affection' : 'Afeksi'} percentage={Math.round((breed.scores.affection / 5) * 100)} color="amber" />
                      </div>
                    </div>
                  </div>

                  <div className="p-4 pt-0">
                    <button
                      type="button"
                      className="w-full py-2.5 rounded-xl bg-orange-50 group-hover:bg-gradient-to-r group-hover:from-orange-500 group-hover:to-amber-500 group-hover:text-white text-orange-800 text-xs font-extrabold transition-all flex items-center justify-center gap-1"
                    >
                      <span>{isEn ? 'View Details' : 'Lihat Detail'}</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Detail Modal */}
      <BreedDetailModal
        breed={selectedBreed}
        onClose={() => setSelectedBreed(null)}
      />

    </div>
  );
};
