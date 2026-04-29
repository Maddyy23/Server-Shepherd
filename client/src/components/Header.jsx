import React from 'react';
import { Shield, Sparkles } from 'lucide-react';

export default function Header() {
  return (
    <div>
      <div className="flex items-center gap-3 sm:gap-4">
        <div className="relative flex-shrink-0">
          <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl blur-xl opacity-50 animate-pulse"></div>
          <div className="relative bg-gradient-to-br from-purple-600 to-pink-600 p-3 sm:p-4 rounded-2xl shadow-2xl">
            <Shield className="text-white" size={28} strokeWidth={2.5} />
          </div>
        </div>
        <div className="min-w-0">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white via-purple-200 to-pink-200 flex items-center gap-2 sm:gap-3 flex-wrap">
            Server Shepherd
            <Sparkles className="text-yellow-400 animate-pulse flex-shrink-0" size={24} />
          </h1>
          <p className="text-gray-300 text-sm sm:text-base lg:text-lg mt-1">
            Real-time monitoring & gamified log visualization
          </p>
        </div>
      </div>
    </div>
  );
}