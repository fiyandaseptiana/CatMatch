import React from 'react';

interface ScoreBarProps {
  label: string;
  value: number; // 1 to 5
  icon?: React.ReactNode;
  hint?: string;
}

export const ScoreBar: React.FC<ScoreBarProps> = ({ label, value, icon, hint }) => {
  const clamped = Math.max(1, Math.min(5, Math.round(value || 3)));
  
  return (
    <div className="bg-white/90 rounded-2xl p-3 border border-orange-100/90 shadow-sm hover:border-orange-300 transition-colors">
      <div className="flex items-center justify-between text-xs mb-2">
        <span className="font-bold text-slate-800 flex items-center gap-1.5">
          {icon}
          {label}
        </span>
        <span className="font-extrabold text-orange-700 bg-orange-50 px-2 py-0.5 rounded-md border border-orange-200">
          {clamped}/5
        </span>
      </div>
      <div className="grid grid-cols-5 gap-1.5">
        {[1, 2, 3, 4, 5].map((i) => (
          <div
            key={i}
            className={`h-2.5 rounded-full transition-all duration-300 ${
              i <= clamped
                ? 'bg-gradient-to-r from-orange-500 to-amber-400 shadow-xs shadow-orange-500/30'
                : 'bg-slate-100'
            }`}
          />
        ))}
      </div>
      {hint && <p className="text-[10px] text-slate-400 mt-1">{hint}</p>}
    </div>
  );
};

interface PercentageBarProps {
  label: string;
  percentage: number;
  color?: 'orange' | 'amber' | 'blue';
}

export const PercentageBar: React.FC<PercentageBarProps> = ({ label, percentage, color = 'orange' }) => {
  const colorMap = {
    orange: 'bg-gradient-to-r from-orange-600 via-orange-500 to-amber-400 shadow-sm shadow-orange-500/30',
    amber: 'bg-gradient-to-r from-amber-500 to-yellow-400 shadow-sm shadow-amber-500/30',
    blue: 'bg-gradient-to-r from-sky-500 to-cyan-400',
  };

  return (
    <div className="space-y-1.5">
      <div className="flex justify-between text-xs font-bold text-slate-800">
        <span>{label}</span>
        <span className="text-orange-700">{percentage}%</span>
      </div>
      <div className="h-2.5 w-full bg-orange-100/60 rounded-full overflow-hidden p-0.5">
        <div 
          className={`h-full rounded-full transition-all duration-500 ${colorMap[color]}`}
          style={{ width: `${Math.min(100, Math.max(0, percentage))}%` }}
        />
      </div>
    </div>
  );
};
