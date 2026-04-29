import React, { useEffect, useState } from "react";
import { FileText, AlertCircle, CheckCircle, Clock, Activity } from "lucide-react";

export default function LogsDashboard({ logs: propLogs, selectedLog: propSelectedLog, onSelectLog }) {
  const [internalLogs, setInternalLogs] = useState([]);
  const [internalSelectedLog, setInternalSelectedLog] = useState(null);

  // Use props if provided, otherwise use internal state
  const logs = propLogs !== undefined ? propLogs : internalLogs;
  const selectedLog = propSelectedLog !== undefined ? propSelectedLog : internalSelectedLog;
  const handleSelectLog = onSelectLog || setInternalSelectedLog;

  console.log('📊 LogDetailPanel render:', {
    usingProps: propLogs !== undefined,
    logsCount: logs.length,
    selectedLogId: selectedLog?.id,
    hasOnSelectLog: !!onSelectLog
  });

  // 🟢 Fetch initial logs (only if no props provided)
  useEffect(() => {
    if (propLogs !== undefined) {
      console.log('✅ Using props from parent, skipping initial fetch');
      return;
    }
    
    fetch("https://localhost:8000/logs")
      .then((res) => res.json())
      .then((data) => {
        if (data.logs) {
          const formatted = data.logs.map((line, idx) => ({
            id: idx + 1,
            message: line,
            timestamp: extractTimestamp(line),
            status: line.includes("500") || line.toLowerCase().includes("error") ? "error" : "ok",
          }));
          setInternalLogs(formatted);
        }
      })
      .catch((err) => console.error("❌ Failed to fetch logs:", err));
  }, [propLogs]);

  // 🔄 Live WebSocket updates (only if no props provided)
  useEffect(() => {
    if (propLogs !== undefined) {
      console.log('✅ Using props from parent, skipping WebSocket');
      return;
    }
    
    console.log('🔌 Creating internal WebSocket connection');
    const ws = new WebSocket("ws://localhost:8000/ws/logs");
    ws.onmessage = (event) => {
      const msg = JSON.parse(event.data);
      if (msg.type === "log_update") {
        const newLog = {
          id: Date.now(),
          message: msg.line,
          timestamp: extractTimestamp(msg.line),
          status: msg.line.includes("500") || msg.line.toLowerCase().includes("error") ? "error" : "ok",
        };
        setInternalLogs((prev) => [...prev.slice(-99), newLog]);
      }
    };
    ws.onopen = () => console.log("🟢 Connected to /ws/logs");
    ws.onclose = () => console.log("🔴 Disconnected from /ws/logs");
    return () => ws.close();
  }, [propLogs]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
      {/* Left side: Logs list - REDUCED HEIGHT */}
      <div className="bg-black/40 backdrop-blur-lg border border-white/10 rounded-2xl overflow-hidden h-[400px]">
        <div className="px-4 py-3 border-b border-white/10 bg-white/5">
          <div className="flex items-center justify-between">
            <h2 className="text-white font-bold text-lg">📜 Live Logs</h2>
            <span className="text-xs bg-blue-500/20 text-blue-300 px-2 py-1 rounded-full">
              {logs.length}
            </span>
          </div>
        </div>
        <div className="overflow-y-auto h-[calc(100%-52px)] custom-scrollbar">
          {logs.length > 0 ? (
            [...logs].reverse().map((log) => (
              <div
                key={log.id}
                onClick={() => handleSelectLog(log)}
                className={`px-3 py-2 border-b border-white/5 cursor-pointer hover:bg-white/10 transition-colors duration-150 ${
                  selectedLog?.id === log.id ? "bg-blue-500/20 border-l-4 border-l-blue-500" : ""
                }`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <div className="text-[10px] text-gray-400 font-mono">{log.timestamp}</div>
                  <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                    log.status === "error" 
                      ? 'bg-red-500/20 text-red-300' 
                      : 'bg-green-500/20 text-green-300'
                  }`}>
                    {log.status === "error" ? '500' : '200'}
                  </span>
                </div>
                <div
                  className={`font-mono text-xs line-clamp-1 ${
                    log.status === "error" ? "text-red-400" : "text-green-400"
                  }`}
                >
                  {log.message}
                </div>
              </div>
            ))
          ) : (
            <div className="text-gray-500 text-center py-8">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-white/5 mb-3">
                <FileText className="text-gray-400" size={24} />
              </div>
              <p className="text-sm">No logs available</p>
            </div>
          )}
        </div>
      </div>

      {/* Right side: Log details - REDUCED HEIGHT */}
      <div className="bg-gradient-to-br from-white/5 to-white/10 backdrop-blur-xl rounded-2xl border border-white/10 shadow-2xl overflow-hidden h-[400px]">
        <div className="bg-gradient-to-r from-blue-600/30 to-indigo-600/30 px-4 py-3 border-b border-white/10">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <FileText className="text-blue-400" size={18} />
            Log Details
          </h2>
        </div>

        {selectedLog ? (
          <div className="p-4 space-y-3 overflow-y-auto h-[calc(100%-52px)] custom-scrollbar">
            {/* Status Badge - COMPACT */}
            <div className="flex items-center justify-center">
              <div
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl ${
                  selectedLog.status === "error"
                    ? "bg-gradient-to-r from-red-500/20 to-orange-500/20 border border-red-500/50"
                    : "bg-gradient-to-r from-green-500/20 to-emerald-500/20 border border-green-500/50"
                }`}
              >
                {selectedLog.status === "error" ? (
                  <>
                    <AlertCircle size={20} className="text-red-400 flex-shrink-0" />
                    <div>
                      <div className="text-red-300 font-bold text-sm">Error Response</div>
                      <div className="text-red-200 text-xs">HTTP 500</div>
                    </div>
                  </>
                ) : (
                  <>
                    <CheckCircle size={20} className="text-green-400 flex-shrink-0" />
                    <div>
                      <div className="text-green-300 font-bold text-sm">Healthy Response</div>
                      <div className="text-green-200 text-xs">HTTP 200</div>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Timestamp - COMPACT */}
            <div className="bg-white/5 rounded-lg p-3 border border-white/10">
              <div className="flex items-center gap-2 mb-1">
                <Clock size={12} className="text-cyan-400 flex-shrink-0" />
                <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">
                  Timestamp
                </label>
              </div>
              <p className="font-mono text-sm text-white break-all">
                {selectedLog.timestamp}
              </p>
            </div>

            {/* Log ID - COMPACT */}
            <div className="bg-white/5 rounded-lg p-3 border border-white/10">
              <div className="flex items-center gap-2 mb-1">
                <Activity size={12} className="text-purple-400 flex-shrink-0" />
                <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">
                  Log ID
                </label>
              </div>
              <p className="font-mono text-xs text-gray-300 break-all">
                {selectedLog.id.toString()}
              </p>
            </div>

            {/* Message - COMPACT */}
            <div className="bg-white/5 rounded-lg p-3 border border-white/10">
              <div className="flex items-center gap-2 mb-2">
                <FileText size={12} className="text-yellow-400 flex-shrink-0" />
                <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">
                  Full Message
                </label>
              </div>
              <div className="bg-black/40 rounded-lg p-2 border border-white/5 max-h-32 overflow-y-auto custom-scrollbar">
                <pre className="font-mono text-[10px] text-gray-300 whitespace-pre-wrap break-words leading-relaxed">
                  {selectedLog.message}
                </pre>
              </div>
            </div>

            {/* Actions - COMPACT */}
            <div className="flex gap-2 pt-2">
              <button 
                onClick={() => navigator.clipboard.writeText(selectedLog.message)}
                className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-semibold py-2 px-3 rounded-lg transition-all duration-200 text-xs"
              >
                Copy
              </button>
              <button 
                onClick={() => handleSelectLog(null)}
                className="flex-1 bg-white/10 hover:bg-white/20 text-white font-semibold py-2 px-3 rounded-lg transition-all duration-200 border border-white/20 text-xs"
              >
                Close
              </button>
            </div>
          </div>
        ) : (
          <div className="p-6 text-center flex flex-col items-center justify-center h-[calc(100%-52px)]">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-white/5 mb-3">
              <FileText className="text-gray-400" size={24} />
            </div>
            <p className="text-gray-400 text-sm font-medium mb-1">No log selected</p>
            <p className="text-gray-500 text-xs">Click on a log entry to view details</p>
          </div>
        )}
      </div>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.05);
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.2);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 255, 255, 0.3);
        }
      `}</style>
    </div>
  );
}

// Helper function to extract timestamp
function extractTimestamp(line) {
  const match = line.match(/\[(.*?)\]/);
  return match ? match[1] : new Date().toISOString();
}