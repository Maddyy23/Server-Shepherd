// import React from 'react';
// import { Wifi, WifiOff } from 'lucide-react';

// export default function ConnectionStatus({ isConnected }) {
//   return (
//     <div className={`flex items-center gap-2 sm:gap-3 px-3 sm:px-5 py-2 sm:py-3 rounded-2xl border-2 backdrop-blur-xl transition-all duration-300 ${
//       isConnected
//         ? 'bg-green-500/10 border-green-500/50 shadow-lg shadow-green-500/20'
//         : 'bg-red-500/10 border-red-500/50 shadow-lg shadow-red-500/20'
//     }`}>
//       <div className="relative flex-shrink-0">
//         {isConnected ? (
//           <Wifi className="text-green-400" size={20} />
//         ) : (
//           <WifiOff className="text-red-400" size={20} />
//         )}
//         <div className={`absolute -top-1 -right-1 w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full ${
//           isConnected ? 'bg-green-500 animate-pulse' : 'bg-red-500'
//         }`} />
//       </div>
//       <div className="min-w-0">
//         <div className={`text-xs sm:text-sm font-bold ${isConnected ? 'text-green-300' : 'text-red-300'}`}>
//           {isConnected ? 'Connected' : 'Disconnected'}
//         </div>
//         <div className="text-xs text-gray-400 hidden sm:block">
//           {isConnected ? 'Live stream active' : 'Attempting to reconnect...'}
//         </div>
//       </div>
//     </div>
//   );
// }

import React, { useEffect, useState } from 'react';

export default function ConnectionStatus() {
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    // Function to check server connection
    const checkConnection = async () => {
      try {
        const response = await fetch('https://localhost:8000/health'); // create /health endpoint in FastAPI
        if (response.ok) {
          setIsConnected(true);
        } else {
          setIsConnected(false);
        }
      } catch (err) {
        setIsConnected(false);
      }
    };

    // Initial check
    checkConnection();

    // Poll every 5 seconds
    const interval = setInterval(checkConnection, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className={`status-pill ${isConnected ? 'bg-green-500/10 border-green-500/50' : 'bg-red-500/10 border-red-500/50'}`}>
      <div className="relative flex-shrink-0">
        <div className={`w-5 h-5 sm:w-6 sm:h-6 rounded-full ${isConnected ? 'bg-green-400 animate-pulse' : 'bg-red-400'}`} />
      </div>
      <div className="min-w-0">
        <div className={`text-xs sm:text-sm font-bold ${isConnected ? 'text-green-300' : 'text-red-300'}`}>
          {isConnected ? 'Connected' : 'Disconnected'}
        </div>
        <div className="text-xs text-gray-400 hidden sm:block">
          {isConnected ? 'Live stream active' : 'Attempting to reconnect...'}
        </div>
      </div>
    </div>
  );
}