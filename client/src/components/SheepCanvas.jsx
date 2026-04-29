import React from 'react';

export default function SheepCanvas({ sheep, onSheepClick }) {
  const getSheepColor = (s) => {
    if (s.acknowledged) return '#6B7280';
    return s.status === 'healthy' ? '#10B981' : '#EF4444';
  };

  const getSheepGlow = (s) => {
    if (s.acknowledged) return 'none';
    return s.status === 'healthy' 
      ? 'drop-shadow(0 0 8px rgba(16, 185, 129, 0.6))' 
      : 'drop-shadow(0 0 12px rgba(239, 68, 68, 0.8))';
  };

  return (
    <div className="card">
      <div className="card-body">
        <div className="space-y-6">
          <div className="bg-gradient-to-b from-sky-200 via-emerald-100 to-green-200 rounded-xl overflow-hidden border-2 border-white/20 shadow-inner relative py-6">
            {/* Ground line */}
            <div className="absolute bottom-8 left-0 right-0 h-0.5 bg-green-600 opacity-20"></div>
            
            <svg className="w-full h-52" viewBox="0 0 700 150" preserveAspectRatio="xMidYMid meet">
              {/* Clouds */}
              <ellipse cx="100" cy="20" rx="30" ry="15" fill="white" opacity="0.7" />
              <ellipse cx="120" cy="25" rx="25" ry="12" fill="white" opacity="0.7" />
              <ellipse cx="500" cy="30" rx="35" ry="18" fill="white" opacity="0.6" />
              <ellipse cx="520" cy="35" rx="28" ry="14" fill="white" opacity="0.6" />

              {sheep.map((s) => (
                <g
                  key={s.id}
                  transform={`translate(${s.x}, 100)`}
                  onClick={() => onSheepClick(s.id)}
                  className="cursor-pointer hover:scale-110 transition-transform"
                  style={{ filter: getSheepGlow(s) }}
                >
                  {/* Shadow */}
                  <ellipse
                    cx="0"
                    cy="28"
                    rx="22"
                    ry="6"
                    fill="black"
                    opacity="0.15"
                  />
                  
                  {/* Sheep Body - fluffy cloud shape */}
                  <ellipse cx="0" cy="0" rx="28" ry="18" fill={getSheepColor(s)} stroke="#1F2937" strokeWidth="1.5" />
                  <circle cx="-12" cy="-8" r="12" fill={getSheepColor(s)} stroke="#1F2937" strokeWidth="1.5" />
                  <circle cx="12" cy="-5" r="10" fill={getSheepColor(s)} stroke="#1F2937" strokeWidth="1.5" />
                  
                  {/* Sheep Head */}
                  <ellipse cx="-24" cy="6" rx="11" ry="13" fill={getSheepColor(s)} stroke="#1F2937" strokeWidth="1.5" />
                  
                  {/* Ears */}
                  <ellipse cx="-28" cy="0" rx="4" ry="6" fill={getSheepColor(s)} stroke="#1F2937" strokeWidth="1" />
                  <ellipse cx="-20" cy="-2" rx="4" ry="6" fill={getSheepColor(s)} stroke="#1F2937" strokeWidth="1" />
                  
                  {/* Eyes */}
                  <circle cx="-26" cy="4" r="2.5" fill="black" />
                  <circle cx="-25" cy="3" r="1" fill="white" />
                  
                  {/* Nose */}
                  <ellipse cx="-30" cy="10" rx="2" ry="1.5" fill="#1F2937" />
                  
                  {/* Legs */}
                  <rect x="-14" y="18" width="3" height="12" rx="1.5" fill="#1F2937" />
                  <rect x="-4" y="18" width="3" height="12" rx="1.5" fill="#1F2937" />
                  <rect x="6" y="18" width="3" height="12" rx="1.5" fill="#1F2937" />
                  <rect x="16" y="18" width="3" height="12" rx="1.5" fill="#1F2937" />
                  
                  {/* Tail */}
                  <path 
                    d="M 22 8 Q 28 8, 30 4" 
                    fill="none" 
                    stroke="#1F2937" 
                    strokeWidth="2.5" 
                    strokeLinecap="round"
                  />
                  
                  {/* Acknowledged X mark */}
                  {s.acknowledged && s.status === 'error' && (
                    <g>
                      <line x1="-8" y1="-12" x2="8" y2="8" stroke="#1F2937" strokeWidth="4" strokeLinecap="round" />
                      <line x1="8" y1="-12" x2="-8" y2="8" stroke="#1F2937" strokeWidth="4" strokeLinecap="round" />
                      <line x1="-8" y1="-12" x2="8" y2="8" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
                      <line x1="8" y1="-12" x2="-8" y2="8" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
                    </g>
                  )}
                </g>
              ))}
            </svg>
          </div>

          <div className="flex items-center justify-center flex-wrap gap-4 text-sm pt-2">
            <div className="flex items-center gap-2 bg-white/10 px-4 py-2 rounded-full backdrop-blur-sm">
              <div className="w-3 h-3 rounded-full bg-green-500 shadow-lg shadow-green-500/50"></div>
              <span className="text-gray-200 font-medium">Healthy (200)</span>
            </div>
            <div className="flex items-center gap-2 bg-white/10 px-4 py-2 rounded-full backdrop-blur-sm">
              <div className="w-3 h-3 rounded-full bg-red-500 shadow-lg shadow-red-500/50 animate-pulse"></div>
              <span className="text-gray-200 font-medium">Error (500)</span>
            </div>
            <div className="flex items-center gap-2 bg-white/10 px-4 py-2 rounded-full backdrop-blur-sm">
              <div className="w-3 h-3 rounded-full bg-gray-500"></div>
              <span className="text-gray-200 font-medium">Acknowledged</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}