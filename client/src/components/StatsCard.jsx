import React from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';

export default function StatsCard({ 
  title, 
  value, 
  icon: Icon,
  iconColor,
  bgGradient,
  borderColor,
  trend
}) {
  return (
    <div className={`card ${bgGradient} p-5 sm:p-6 ${borderColor} hover:scale-105 transition-all duration-300`}>
      <div className="flex items-start justify-between mb-4">
        <div className={`p-3 rounded-xl bg-white/10 ${iconColor} flex-shrink-0`}>
          <Icon size={24} strokeWidth={2} className="sm:w-7 sm:h-7" />
        </div>
        {trend && (
          <div className={`flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full ${
            trend === 'up' ? 'text-red-400 bg-red-500/10' : 'text-green-400 bg-green-500/10'
          }`}>
            {trend === 'up' ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
            {trend === 'up' ? 'High' : 'Low'}
          </div>
        )}
      </div>
      <div>
        <p className="text-gray-400 text-xs font-semibold uppercase tracking-wider mb-2">
          {title}
        </p>
        <p className="text-white text-3xl sm:text-4xl font-bold truncate">{value}</p>
      </div>
    </div>
  );
}