
import React from 'react';

interface StatCardProps {
  label: string;
  value: string;
  subValue?: string;
  trend?: 'up' | 'down' | 'neutral';
  icon?: React.ReactNode;
}

export const StatCard: React.FC<StatCardProps> = ({ label, value, subValue, trend, icon }) => {
  return (
    <div className="bg-slate-800/50 border border-slate-700 p-6 rounded-2xl backdrop-blur-sm">
      <div className="flex items-center justify-between mb-2">
        <span className="text-slate-400 text-sm font-medium">{label}</span>
        <div className="text-slate-400">
          {icon}
        </div>
      </div>
      <div className="text-2xl font-bold text-white mb-1">
        {value}
      </div>
      {subValue && (
        <div className={`text-sm font-medium ${
          trend === 'up' ? 'text-emerald-400' : 
          trend === 'down' ? 'text-rose-400' : 'text-slate-400'
        }`}>
          {trend === 'up' ? '↑' : trend === 'down' ? '↓' : ''} {subValue}
        </div>
      )}
    </div>
  );
};
