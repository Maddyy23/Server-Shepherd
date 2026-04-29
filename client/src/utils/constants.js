export const WS_URL = import.meta.env.VITE_WS_URL || 'ws://localhost:8000/ws';
export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';
// export const WS_URL = import.meta.env.VITE_WS_URL || 'https://serversh/ws';
// export const API_URL = import.meta.env.VITE_API_URL || 'https://serversheperdbackend.onrender.com';

export const COLORS = {
  HEALTHY: '#10B981',
  ERROR: '#EF4444',
  ACKNOWLEDGED: '#9CA3AF',
};

export const MAX_LOGS = 10;
export const MAX_SHEEP = 20;