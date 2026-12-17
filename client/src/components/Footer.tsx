import React from 'react';
import { Cat } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export const Footer: React.FC = () => {
  const { lang } = useLanguage();
  const isEn = lang === 'en';

  return (
    <footer className="bg-white/80 backdrop-blur-md border-t border-orange-200/60 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-orange-600 to-amber-500 flex items-center justify-center text-white shadow-md shadow-orange-500/25">
              <Cat className="w-5 h-5" />
            </div>
            <div>
              <p className="font-extrabold text-slate-900 text-sm tracking-tight">
                CatMatch
              </p>
              <p className="text-[11px] text-slate-500">
                {isEn ? 'Next-Gen Intelligent Cat Breed Matching System' : 'Sistem Cerdas Rekomendasi Ras Kucing'}
              </p>
            </div>
          </div>

          <p className="text-xs text-slate-400">
            &copy; {new Date().getFullYear()} CatMatch. {isEn ? 'All rights reserved.' : 'Hak cipta dilindungi.'}
          </p>

        </div>
      </div>
    </footer>
  );
};
