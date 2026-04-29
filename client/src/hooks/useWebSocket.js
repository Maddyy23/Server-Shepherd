import { useState, useEffect, useRef } from 'react';

export function useWebSocket(url) {
  const [isConnected, setIsConnected] = useState(false);
  const [data, setData] = useState(null);
  const wsRef = useRef(null);

  useEffect(() => {
    // If no URL provided, do nothing (no mock mode here)
    if (!url) {
      setIsConnected(false);
      setData(null);
      return;
    }


    const ws = new WebSocket(url);
    wsRef.current = ws;

    ws.onopen = () => setIsConnected(true);
    ws.onmessage = (event) => setData(event.data);
    ws.onerror = () => setIsConnected(false);
    ws.onclose = () => setIsConnected(false);

    return () => ws.close();
  }, [url]);

  return { isConnected, data, ws: wsRef.current };
}