import React, { useState, useEffect } from 'react';
import { 
  Search, MapPin, Eye, 
  Loader2, Grid, List, Zap
} from 'lucide-react';
import { Breed } from '../types';
import { fetchBreeds } from '../api/client';
import { BreedDetailModal } from '../components/BreedDetailModal';
import { useLanguage } from '../context/LanguageContext';
import {
  translateBreedGroup,
  translateOrigin,
  translateTemperament,
} from '../utils/breedTranslations';

interface DatasetPageProps {
  breedCount?: number;
}

export const DatasetPage: React.FC<DatasetPageProps> = ({ breedCount = 103 }) => {
  const { lang } = useLanguage();
  const isEn = lang === 'en';
  const [breeds, setBreeds] = useState<Breed[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalBreeds, setTotalBreeds] = useState(0);
  
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [selectedBreed, setSelectedBreed] = useState<Breed | null>(null);

  const loadBreedsData = async (currentPage = 1) => {
    setLoading(true);
    try {
      const res = await fetchBreeds({
        page: currentPage,
        limit: 24,
        name: search || undefined,
      });
      setBreeds(res.data);
      setPage(res.pagination.page);
      setTotalPages(res.pagination.totalPages);
      setTotalBreeds(res.pagination.total);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      loadBreedsData(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  return (
    <div className="max-w-7xl mx-auto py-8 space-y-8">
      
      {/* Header */}
      <div className="pb-6 border-b border-orange-200">
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-orange-100 text-orange-900 text-xs font-black mb-2 border border-orange-300">
          <Zap className="w-3.5 h-3.5 text-orange-600 fill-orange-600" />
          CatMatch Master Studio
        </div>
        <h1 className="text-2xl sm:text-4xl font-black text-slate-950 tracking-tight">
          {isEn ? `Catalog of ${breedCount} World Cat Breeds` : `Katalog ${breedCount} Ras Kucing Dunia`}
        </h1>
        <p className="text-slate-500 text-xs sm:text-sm mt-0.5">
          {isEn
            ? 'Curated official database with high-resolution photos and verified temperament traits.'
            : 'Database terkurasi resmi dengan foto beresolusi tinggi dan karakteristik sifat terverifikasi.'}
        </p>
      </div>

      {/* Search & View Mode Toggle Bar */}
      <div className="bg-white p-3 sm:p-4 rounded-2xl sm:rounded-3xl border border-orange-200/90 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-orange-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={
              isEn
                ? 'Search cat breed (e.g. Bengal, Persian, Ragdoll, Maine Coon)...'
                : 'Cari ras kucing (misal: Bengal, Persian, Ragdoll, Maine Coon)...'
            }
            className="w-full pl-9 pr-4 py-2.5 text-xs sm:text-sm bg-orange-50/40 border border-orange-200 rounded-2xl focus:outline-none focus:border-orange-500 focus:bg-white transition-all"
          />
        </div>

        {/* View mode toggle */}
        <div className="flex items-center gap-1 bg-orange-100/60 p-1.5 rounded-2xl self-end sm:self-auto border border-orange-200 shrink-0">
          <button
            onClick={() => setViewMode('grid')}
            className={`p-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
              viewMode === 'grid' ? 'bg-white text-orange-900 shadow-sm' : 'text-slate-600 hover:text-orange-900'
            }`}
          >
            <Grid className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Grid</span>
          </button>
          <button
            onClick={() => setViewMode('table')}
            className={`p-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
              viewMode === 'table' ? 'bg-white text-orange-900 shadow-sm' : 'text-slate-600 hover:text-orange-900'
            }`}
          >
            <List className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{isEn ? 'Table' : 'Tabel'}</span>
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      {loading ? (
        <div className="py-20 text-center text-slate-400 space-y-3">
          <Loader2 className="w-9 h-9 animate-spin mx-auto text-orange-500" />
          <p className="text-xs font-bold text-orange-900">
            {isEn ? 'Loading CatMatch catalog...' : 'Memuat katalog CatMatch...'}
          </p>
        </div>
      ) : breeds.length === 0 ? (
        <div className="py-16 text-center text-slate-500 bg-white rounded-3xl border border-orange-200 p-8 shadow-sm">
          <p className="text-4xl mb-2">🔍</p>
          <h3 className="font-extrabold text-slate-900 text-lg">
            {isEn ? 'No matching breeds found' : 'Tidak ada ras yang cocok'}
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            {isEn ? 'Try another breed name keyword.' : 'Coba ketikkan kata kunci nama ras lainnya.'}
          </p>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {breeds.map((breed) => (
            <div
              key={breed.breed_id}
              onClick={() => setSelectedBreed(breed)}
              className="group bg-white rounded-3xl border border-orange-200/90 hover:border-orange-500 shadow-card hover:shadow-glow-orange hover:-translate-y-1 transition-all duration-300 cursor-pointer overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="relative h-48 bg-orange-50 overflow-hidden">
                  <img
                    src={breed.image_url || 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=800&auto=format&fit=crop&q=80'}
                    alt={breed.name}
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.src = 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=800&auto=format&fit=crop&q=80';
                    }}
                    className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                  />

                  {breed.breed_group && (
                    <div className="absolute bottom-2.5 left-2.5 px-2.5 py-0.5 rounded-lg bg-white/90 backdrop-blur-md text-orange-800 font-extrabold text-[10px] border border-orange-200 shadow-xs">
                      {translateBreedGroup(breed.breed_group, isEn)}
                    </div>
                  )}
                </div>

                <div className="p-4 space-y-2">
                  <h4 className="font-extrabold text-slate-900 group-hover:text-orange-700 transition-colors text-base truncate">
                    {breed.name}
                  </h4>
                  <p className="text-xs text-slate-500 flex items-center gap-1 truncate">
                    <MapPin className="w-3.5 h-3.5 text-orange-500 shrink-0" />
                    <span>{translateOrigin(breed.origin, isEn)}</span>
                  </p>
                  
                  {breed.temperament && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {breed.temperament.split(',').slice(0, 2).map((t, idx) => (
                        <span key={idx} className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-orange-50 text-orange-800 border border-orange-200">
                          {translateTemperament(t, isEn)}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="p-4 pt-0">
                <button
                  type="button"
                  className="w-full py-2 rounded-xl bg-orange-50 group-hover:bg-gradient-to-r group-hover:from-orange-500 group-hover:to-amber-500 group-hover:text-white text-orange-800 text-xs font-bold flex items-center justify-center gap-1 transition-all"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>{isEn ? 'View Details' : 'Lihat Detail'}</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-orange-200 overflow-hidden shadow-card">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-orange-50/70 border-b border-orange-200 text-orange-950 uppercase font-black text-[10px] tracking-wider">
                <tr>
                  <th className="py-3.5 px-4">{isEn ? 'Cat Breed' : 'Ras Kucing'}</th>
                  <th className="py-3.5 px-4">{isEn ? 'Origin' : 'Asal Negara'}</th>
                  <th className="py-3.5 px-4">{isEn ? 'Coat Type' : 'Tipe Bulu'}</th>
                  <th className="py-3.5 px-4">{isEn ? 'Life Span' : 'Masa Hidup'}</th>
                  <th className="py-3.5 px-4">{isEn ? 'Weight (kg)' : 'Bobot (kg)'}</th>
                  <th className="py-3.5 px-4 text-right">{isEn ? 'Action' : 'Aksi'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-orange-100 text-slate-700">
                {breeds.map((breed) => (
                  <tr
                    key={breed.breed_id}
                    onClick={() => setSelectedBreed(breed)}
                    className="hover:bg-orange-50/50 cursor-pointer transition-colors"
                  >
                    <td className="py-3 px-4 font-bold text-slate-900 flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-xl bg-orange-100 overflow-hidden shrink-0 border border-orange-200">
                        <img 
                          src={breed.image_url || 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=800&auto=format&fit=crop&q=80'} 
                          alt={breed.name} 
                          onError={(e) => {
                            e.currentTarget.src = 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=800&auto=format&fit=crop&q=80';
                          }}
                          className="w-full h-full object-cover object-top" 
                        />
                      </div>
                      <span>{breed.name}</span>
                    </td>
                    <td className="py-3 px-4">{breed.origin ? translateOrigin(breed.origin, isEn) : '—'}</td>
                    <td className="py-3 px-4">{breed.breed_group ? translateBreedGroup(breed.breed_group, isEn) : '—'}</td>
                    <td className="py-3 px-4">{breed.life_span ? `${breed.life_span} ${isEn ? 'yrs' : 'thn'}` : '—'}</td>
                    <td className="py-3 px-4">{breed.weight_metric ? `${breed.weight_metric} kg` : '—'}</td>
                    <td className="py-3 px-4 text-right">
                      <button className="text-orange-700 hover:text-orange-900 font-extrabold">Detail</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-4 border-t border-orange-200 text-xs">
          <p className="text-slate-500 font-medium">
            {isEn ? (
              <>Page <strong>{page}</strong> of <strong>{totalPages}</strong> ({totalBreeds} total breeds)</>
            ) : (
              <>Halaman <strong>{page}</strong> dari <strong>{totalPages}</strong> ({totalBreeds} total ras)</>
            )}
          </p>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => loadBreedsData(page - 1)}
              disabled={page <= 1}
              className="px-3.5 py-2 rounded-xl border border-orange-200 bg-white disabled:opacity-40 hover:bg-orange-50 font-bold"
            >
              {isEn ? 'Previous' : 'Sebelumnya'}
            </button>
            <button
              onClick={() => loadBreedsData(page + 1)}
              disabled={page >= totalPages}
              className="px-3.5 py-2 rounded-xl border border-orange-200 bg-white disabled:opacity-40 hover:bg-orange-50 font-bold"
            >
              {isEn ? 'Next' : 'Berikutnya'}
            </button>
          </div>
        </div>
      )}

      {/* Breed Detail Modal */}
      <BreedDetailModal
        breed={selectedBreed}
        onClose={() => setSelectedBreed(null)}
      />

    </div>
  );
};
