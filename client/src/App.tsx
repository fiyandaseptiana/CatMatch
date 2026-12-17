import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { RecommendPage } from './pages/RecommendPage';
import { ResultPage } from './pages/ResultPage';
import { DatasetPage } from './pages/DatasetPage';
import { RecommendationResponse } from './types';
import { LanguageProvider } from './context/LanguageContext';

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'home' | 'recommend' | 'dataset' | 'result'>('home');
  const [recommendResult, setRecommendResult] = useState<RecommendationResponse | null>(null);
  const [breedCount, setBreedCount] = useState<number>(103);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('catmatch_theme');
    return saved === 'dark' ? 'dark' : 'light';
  });

  useEffect(() => {
    fetch('/api/recommend/status')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && typeof data.breeds_in_db === 'number' && data.breeds_in_db > 0) {
          setBreedCount(data.breeds_in_db);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('catmatch_theme', theme);
  }, [theme]);

  const handleRecommendationReady = (response: RecommendationResponse) => {
    setRecommendResult(response);
    setActiveTab('result');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackToForm = () => {
    setActiveTab('recommend');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <LanguageProvider>
      <div className="flex flex-col min-h-screen">
        <Navbar
          activeTab={activeTab}
          breedCount={breedCount}
          setActiveTab={(tab) => {
            setActiveTab(tab);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />

        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pb-24 sm:pb-8">
          {activeTab === 'home' && (
            <HomePage
              theme={theme}
              breedCount={breedCount}
              onToggleTheme={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
              onStartRecommend={() => {
                setActiveTab('recommend');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onExploreDataset={() => {
                setActiveTab('dataset');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          )}

          {activeTab === 'recommend' && (
            <RecommendPage breedCount={breedCount} onRecommendationReady={handleRecommendationReady} />
          )}

          {activeTab === 'result' && (
            <ResultPage
              data={recommendResult}
              onBackToForm={handleBackToForm}
            />
          )}

          {activeTab === 'dataset' && (
            <DatasetPage breedCount={breedCount} />
          )}
        </main>

        <Footer />
      </div>
    </LanguageProvider>
  );
};
