import React, { useState, useEffect, useRef } from 'react';
import { Activity, AlertTriangle, CheckCircle2, Clock, Server } from 'lucide-react';
import Header from './components/Header';
import StatsCard from './components/StatsCard';
import SheepCanvas from './components/SheepCanvas';
import LogDetailPanel from './components/LogDetailPanel';
import ConnectionStatus from './components/ConnectionStatus';
import MetricsChart from './components/MetricsChart';
import { useWebSocket } from './hooks/useWebSocket';
import { useLogStats } from './hooks/useLogStats';
import { parseLogLine } from './utils/logParser';
import { WS_URL, API_URL, MAX_LOGS, MAX_SHEEP } from './utils/constants';

export default function App() {
  const [logs, setLogs] = useState([]);
  const [sheep, setSheep] = useState([]);
  const [selectedLog, setSelectedLog] = useState(null);
  const [metricsHistory, setMetricsHistory] = useState([]);

  const { isConnected, data } = useWebSocket(WS_URL);
  const { stats, updateStats } = useLogStats();
  const animationRef = useRef(null);
  const logsWsRef = useRef(null);

  // Fetch initial logs from backend API
  useEffect(() => {
    fetch(`${API_URL}/logs`)
      .then((res) => res.json())
      .then((payload) => {
        if (payload?.logs) {
          const formatted = payload.logs.map((line) => parseLogLine(line));
          setLogs(formatted.slice(-MAX_LOGS));
          
          // Create initial sheep from recent logs
          const recentLogs = formatted.slice(-5);
          const initialSheep = recentLogs.map((log, index) => ({
            id: log.id,
            status: log.status === 'error' ? 'error' : 'healthy',
            x: index * 120 + 50,
            acknowledged: false,
          }));
          setSheep(initialSheep);
          console.log('🐑 Created initial sheep:', initialSheep.length);
          
          // DON'T update stats from history - start fresh at 0
          // formatted.forEach((l) => updateStats(l.status === 'error')); // ❌ REMOVE THIS LINE
          
          // Build initial metrics history for chart display (but don't affect stats)
          const metricsMap = new Map();
          formatted.forEach((log) => {
            const timeKey = log.timestamp || new Date().toLocaleTimeString();
            if (!metricsMap.has(timeKey)) {
              metricsMap.set(timeKey, { timestamp: timeKey, errors: 0, healthy: 0 });
            }
            const entry = metricsMap.get(timeKey);
            if (log.status === 'error') {
              entry.errors += 1;
            } else {
              entry.healthy += 1;
            }
          });
          
          const history = Array.from(metricsMap.values()).slice(-20);
          console.log('📊 Initial metrics history:', history);
          setMetricsHistory(history);
        }
      })
      .catch((err) => console.error('Failed to fetch logs:', err));
  }, []); // ✅ Remove updateStats from dependency array

 // Open logs websocket to receive live log lines (server sends {"type":"log_update","line": "..."} )
  useEffect(() => {
    const wsProtocol = API_URL.startsWith('https') ? 'wss' : 'ws';
    const base = API_URL.replace(/^https?/, wsProtocol);
    const logsWsUrl = `${base}/ws/logs`;

    const ws = new WebSocket(logsWsUrl);
    logsWsRef.current = ws;
    ws.onopen = () => console.log('🟢 connected to /ws/logs');
    ws.onmessage = (evt) => {
      try {
        const msg = JSON.parse(evt.data);
        if (msg.type === 'log_update' && msg.line) {
          const parsed = parseLogLine(msg.line);
          setLogs((prev) => [...prev.slice(-(MAX_LOGS - 1)), parsed]);

          // spawn sheep for visualization
          const newSheep = {
            id: parsed.id,
            status: parsed.status === 'error' ? 'error' : 'healthy',
            x: -50,
            acknowledged: false,
          };
          setSheep((prev) => [...prev.slice(-(MAX_SHEEP - 1)), newSheep]);

          // update stats + metrics
          updateStats(parsed.status === 'error');
          setMetricsHistory((prev) => [
            ...prev.slice(-19),
            {
              timestamp: parsed.timestamp || new Date().toLocaleTimeString(),
              errors: parsed.status === 'error' ? 1 : 0,
              healthy: parsed.status === 'healthy' ? 1 : 0,
            },
          ]);
        }
      } catch (e) {
        console.warn('Invalid log ws message', e);
      }
    };
    ws.onclose = () => console.log('🔴 disconnected from /ws/logs');
    ws.onerror = () => console.log('❌ logs ws error');

    return () => {
      try { ws.close(); } catch (e) {}
      logsWsRef.current = null;
    };
  }, []);



  // Animation loop
  useEffect(() => {
    const animate = () => {
      setSheep((prev) =>
        prev
          .map((s) => ({ ...s, x: s.x + 2 }))
          .filter((s) => s.x < 700)
      );
      animationRef.current = requestAnimationFrame(animate);
    };

    animationRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationRef.current);
  }, []);

  const handleSheepClick = (sheepId) => {
    const log = logs.find((l) => l.id === sheepId);
    if (log) {
      setSelectedLog(log);
      setSheep((prev) =>
        prev.map((s) =>
          s.id === sheepId ? { ...s, acknowledged: true } : s
        )
      );
    }
  };

  const totalRequests = stats.healthy + stats.errors;
  const uptime = '99.8%';
  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-gray-900 via-slate-900 to-gray-900 overflow-x-hidden">
      {/* Animated background particles */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute w-96 h-96 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-blob -top-48 -left-48"></div>
        <div className="absolute w-96 h-96 bg-cyan-500 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-blob animation-delay-2000 top-1/3 -right-48"></div>
        <div className="absolute w-96 h-96 bg-pink-500 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-blob animation-delay-4000 bottom-0 left-1/3"></div>
      </div>

      <div className="relative z-10 w-full min-h-screen flex justify-center">
        <div className="w-full max-w-[1600px] px-4 sm:px-6 lg:px-8 py-8 sm:py-10 lg:py-12">
          {/* Header with Connection Status */}
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 pt-4 pb-8 lg:pt-6 lg:pb-12">
            <div className="flex-shrink-0">
              <Header />
            </div>
            <div className="flex items-center gap-4">
              <ConnectionStatus isConnected={isConnected} />
            </div>
          </div>

          {/* Main Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-5 sm:gap-6 py-6 lg:py-8">
            <StatsCard
              title="Total Requests"
              value={totalRequests}
              icon={Activity}
              iconColor="text-blue-400"
              bgGradient="from-blue-500/10 to-cyan-500/10"
              borderColor="border-blue-500/30"
            />
            <StatsCard
              title="Healthy"
              value={stats.healthy}
              icon={CheckCircle2}
              iconColor="text-green-400"
              bgGradient="from-green-500/10 to-emerald-500/10"
              borderColor="border-green-500/30"
            />
            <StatsCard
              title="Errors"
              value={stats.errors}
              icon={AlertTriangle}
              iconColor="text-red-400"
              bgGradient="from-red-500/10 to-orange-500/10"
              borderColor="border-red-500/30"
            />
            <StatsCard
              title="Error Rate"
              value={`${stats.errorRate}%`}
              icon={Activity}
              iconColor="text-orange-400"
              bgGradient="from-orange-500/10 to-yellow-500/10"
              borderColor="border-orange-500/30"
              trend={stats.errorRate > 10 ? 'up' : 'down'}
            />
            <StatsCard
              title="Uptime"
              value={uptime}
              icon={Server}
              iconColor="text-purple-400"
              bgGradient="from-purple-500/10 to-pink-500/10"
              borderColor="border-purple-500/30"
            />
          </div>

          {/* Main Content Grid - ADJUSTED SPACING */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 lg:gap-8 py-4 lg:py-6">
            {/* Left Column - Sheep Animation */}
            <div className="xl:col-span-2">
              <div className="bg-gradient-to-br from-white/5 to-white/10 backdrop-blur-xl rounded-3xl border border-white/10 shadow-2xl overflow-hidden h-full">
                <div className="bg-gradient-to-r from-indigo-600/30 to-purple-600/30 px-6 lg:px-8 py-5 lg:py-6 border-b border-white/10">
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="text-xl lg:text-2xl font-bold text-white flex items-center gap-3">
                      🐑 Live Request Herd
                    </h2>
                    <span className="text-sm text-gray-300 bg-white/10 px-4 py-1.5 rounded-full font-medium">
                      {sheep.length} active
                    </span>
                  </div>
                  <p className="text-sm text-gray-300">
                    Click on red sheep to acknowledge errors
                  </p>
                </div>
                <div className="px-6 lg:px-8 py-6 lg:py-8">
                  <SheepCanvas sheep={sheep} onSheepClick={handleSheepClick} />
                </div>
              </div>
            </div>

            {/* Right Column - Log Details - COMPACT */}
            <div className="xl:col-span-1">
              <LogDetailPanel logs={logs} selectedLog={selectedLog} onSelectLog={setSelectedLog} />
            </div>
          </div>

          {/* Metrics Chart - MOVED UP WITH LESS SPACING */}
          <div className="py-4 lg:py-6">
            <div className="bg-gradient-to-br from-white/5 to-white/10 backdrop-blur-xl rounded-3xl border border-white/10 shadow-2xl overflow-hidden">
              <div className="bg-gradient-to-r from-cyan-600/30 to-blue-600/30 px-6 lg:px-8 py-5 lg:py-6 border-b border-white/10">
                <div className="flex items-center gap-3 mb-2">
                  <Clock className="text-cyan-400" size={28} />
                  <h2 className="text-xl lg:text-2xl font-bold text-white">
                    Request Timeline
                  </h2>
                </div>
                <p className="text-sm text-gray-300 ml-0 lg:ml-10">
                  Real-time visualization of request status over time
                </p>
              </div>
              <div className="px-6 lg:px-8 py-6 lg:py-8">
                {console.log('📊 Passing to MetricsChart:', {
                  metricsHistoryLength: metricsHistory.length,
                  firstFewPoints: metricsHistory.slice(0, 3)
                })}
                <MetricsChart data={metricsHistory} />
              </div>
            </div>
          </div>

          {/* Footer */}
          <footer className="mt-12 pt-10 pb-8 border-t border-white/10 text-center">
            <p className="text-gray-400 text-sm flex items-center justify-center gap-2 flex-wrap mb-3">
              <Server size={16} className="flex-shrink-0" />
              <span>Server Shepherd Dashboard - Real-time Log Monitoring v1.0</span>
            </p>
            <p className="text-gray-500 text-xs">
              Built with React & WebSocket | © 2024
            </p>
          </footer>
        </div>
      </div>

      <style>{`
        @keyframes blob {
          0%, 100% { transform: translate(0, 0) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
        }
        .animate-blob {
          animation: blob 7s infinite;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        .animation-delay-4000 {
          animation-delay: 4s;
        }
      `}</style>
    </div>
  );
}