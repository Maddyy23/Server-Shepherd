import React from 'react';
import { TrendingUp, BarChart3 } from 'lucide-react';

export default function MetricsChart({ data }) {
  console.log('📊 MetricsChart received data:', {
    hasData: !!data,
    dataLength: data?.length || 0,
    sample: data?.slice(-3)
  });

  if (!data || data.length === 0) {
    return (
      <div className="h-80 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-white/5 mb-6">
            <BarChart3 className="text-gray-400" size={40} />
          </div>
          <p className="text-lg font-medium text-gray-400 mb-2">Waiting for metrics data...</p>
          <p className="text-sm text-gray-500">Data will appear as requests come in</p>
        </div>
      </div>
    );
  }

  const maxValue = Math.max(
    ...data.map((d) => Math.max(d.errors || 0, d.healthy || 0)),
    1
  );

  const totalErrors = data.reduce((sum, d) => sum + (d.errors || 0), 0);
  const totalHealthy = data.reduce((sum, d) => sum + (d.healthy || 0), 0);
  const errorRate = totalErrors + totalHealthy > 0 
    ? ((totalErrors / (totalErrors + totalHealthy)) * 100).toFixed(1)
    : 0;

  return (
    <div className="space-y-8">
      {/* Summary Cards - LARGER */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-green-500/10 to-emerald-500/10 rounded-2xl p-6 border-2 border-green-500/30 hover:scale-105 transition-all duration-300">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-4 h-4 rounded-full bg-green-500 shadow-lg shadow-green-500/50"></div>
            <span className="text-sm text-gray-300 font-semibold uppercase tracking-wider">Healthy Requests</span>
          </div>
          <p className="text-5xl font-bold text-green-400">{totalHealthy}</p>
        </div>
        
        <div className="bg-gradient-to-br from-red-500/10 to-orange-500/10 rounded-2xl p-6 border-2 border-red-500/30 hover:scale-105 transition-all duration-300">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-4 h-4 rounded-full bg-red-500 shadow-lg shadow-red-500/50 animate-pulse"></div>
            <span className="text-sm text-gray-300 font-semibold uppercase tracking-wider">Error Requests</span>
          </div>
          <p className="text-5xl font-bold text-red-400">{totalErrors}</p>
        </div>
        
        <div className="bg-gradient-to-br from-orange-500/10 to-yellow-500/10 rounded-2xl p-6 border-2 border-orange-500/30 hover:scale-105 transition-all duration-300">
          <div className="flex items-center gap-3 mb-3">
            <TrendingUp className="text-orange-400" size={20} />
            <span className="text-sm text-gray-300 font-semibold uppercase tracking-wider">Error Rate</span>
          </div>
          <p className="text-5xl font-bold text-orange-400">{errorRate}%</p>
        </div>
      </div>

      {/* Chart - IMPROVED */}
      <div className="bg-gradient-to-br from-white/5 to-white/10 rounded-2xl p-8 border border-white/20">
        <div className="mb-6">
          <h3 className="text-xl font-bold text-white mb-2">Request Flow Over Time</h3>
          <p className="text-sm text-gray-400">Hover over bars to see detailed breakdown</p>
        </div>

        <div className="relative">
          {/* Y-axis labels */}
          <div className="absolute left-0 top-0 bottom-12 w-12 flex flex-col justify-between text-right pr-3">
            <span className="text-sm font-mono text-gray-400">{maxValue}</span>
            <span className="text-sm font-mono text-gray-400">{Math.floor(maxValue * 0.75)}</span>
            <span className="text-sm font-mono text-gray-400">{Math.floor(maxValue * 0.5)}</span>
            <span className="text-sm font-mono text-gray-400">{Math.floor(maxValue * 0.25)}</span>
            <span className="text-sm font-mono text-gray-400">0</span>
          </div>

          {/* Chart area */}
          <div className="ml-16">
            <div className="flex items-end justify-between h-80 gap-3 px-4">
              {data.map((point, index) => {
                const errors = point.errors || 0;
                const healthy = point.healthy || 0;
                const total = errors + healthy;
                
                const errorHeight = total > 0 ? (errors / maxValue) * 100 : 0;
                const healthyHeight = total > 0 ? (healthy / maxValue) * 100 : 0;

                return (
                  <div
                    key={index}
                    className="flex-1 flex flex-col justify-end items-center group relative min-w-[16px]"
                  >
                    {/* Tooltip - IMPROVED */}
                    <div className="absolute bottom-full mb-4 opacity-0 group-hover:opacity-100 transition-all duration-200 pointer-events-none z-20">
                      <div className="bg-gray-900 text-white rounded-xl px-5 py-4 shadow-2xl border-2 border-white/30 whitespace-nowrap backdrop-blur-xl">
                        <div className="font-bold text-base mb-3 text-center border-b border-white/20 pb-2">
                          {point.timestamp}
                        </div>
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-6">
                            <div className="flex items-center gap-2">
                              <div className="w-3 h-3 rounded-full bg-green-400"></div>
                              <span className="text-green-300 font-medium text-sm">Healthy:</span>
                            </div>
                            <span className="text-white font-bold text-lg">{healthy}</span>
                          </div>
                          <div className="flex items-center justify-between gap-6">
                            <div className="flex items-center gap-2">
                              <div className="w-3 h-3 rounded-full bg-red-400"></div>
                              <span className="text-red-300 font-medium text-sm">Errors:</span>
                            </div>
                            <span className="text-white font-bold text-lg">{errors}</span>
                          </div>
                          <div className="pt-2 border-t border-white/20 flex items-center justify-between gap-6">
                            <span className="text-gray-300 font-medium text-sm">Total:</span>
                            <span className="text-white font-bold text-lg">{total}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Bars - LARGER */}
                    <div className="w-full flex flex-col justify-end items-center" style={{ height: '100%' }}>
                      {/* Error bar */}
                      {errorHeight > 0 && (
                        <div
                          className="w-full bg-gradient-to-t from-red-600 via-red-500 to-red-400 rounded-t-lg transition-all duration-300 hover:brightness-125 hover:scale-105 shadow-lg"
                          style={{ 
                            height: `${errorHeight}%`, 
                            minHeight: errors > 0 ? '8px' : '0',
                            boxShadow: '0 0 20px rgba(239, 68, 68, 0.5)'
                          }}
                        />
                      )}
                      
                      {/* Healthy bar */}
                      {healthyHeight > 0 && (
                        <div
                          className={`w-full bg-gradient-to-t from-green-600 via-green-500 to-green-400 transition-all duration-300 hover:brightness-125 hover:scale-105 shadow-lg ${
                            errorHeight === 0 ? 'rounded-t-lg' : ''
                          } rounded-b-lg`}
                          style={{ 
                            height: `${healthyHeight}%`, 
                            minHeight: healthy > 0 ? '8px' : '0',
                            boxShadow: '0 0 20px rgba(16, 185, 129, 0.5)'
                          }}
                        />
                      )}
                    </div>

                    {/* Timestamp label - LARGER & MORE VISIBLE */}
                    {index % 3 === 0 && (
                      <div className="absolute -bottom-10 text-xs font-mono text-gray-400 font-medium whitespace-nowrap">
                        {point.timestamp?.split(' ')[1] || point.timestamp}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* X-axis line */}
            <div className="h-px bg-white/20 mt-12"></div>
          </div>
        </div>
      </div>

      {/* Legend - LARGER */}
      <div className="flex items-center justify-center gap-8 text-base">
        <div className="flex items-center gap-3 bg-white/5 px-6 py-3 rounded-xl border border-white/10">
          <div className="w-6 h-6 bg-gradient-to-br from-green-600 to-green-400 rounded-lg shadow-lg shadow-green-500/50"></div>
          <span className="text-gray-200 font-semibold">Healthy Requests</span>
        </div>
        <div className="flex items-center gap-3 bg-white/5 px-6 py-3 rounded-xl border border-white/10">
          <div className="w-6 h-6 bg-gradient-to-br from-red-600 to-red-400 rounded-lg shadow-lg shadow-red-500/50"></div>
          <span className="text-gray-200 font-semibold">Error Requests</span>
        </div>
      </div>
    </div>
  );
}