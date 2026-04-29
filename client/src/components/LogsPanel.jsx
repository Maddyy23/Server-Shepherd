import React from 'react';
import { AlertCircle, CheckCircle, Clock } from 'lucide-react';

export default function LogsPanel({ logs, selectedLog, onSelectLog }) {
  return (
    <div className="card bg-gradient-to-br from-white/5 to-white/10">
      <div className="card-header">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-white flex items-center gap-3">
            <Clock className="text-violet-400" size={24} />
            Recent Activity
          </h2>
          <span className="badge text-sm text-gray-300">{logs.length} logs</span>
        </div>
      </div>
      
      <div className="divide-y divide-white/5 max-h-96 overflow-y-auto custom-scrollbar card-body-sm">
        {logs.length === 0 ? (
          <div className="p-12 text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-white/5 mb-4">
              <Clock className="text-gray-400" size={32} />
            </div>
            <p className="text-gray-400 text-lg">Waiting for log entries...</p>
            <p className="text-gray-500 text-sm mt-2">Logs will appear here in real-time</p>
          </div>
        ) : (
          logs.slice().reverse().map((log, index) => (
            <div
              key={log.id}
              onClick={() => onSelectLog(log)}
              className={`p-4 cursor-pointer transition-all duration-200 ${
                selectedLog?.id === log.id ? 'bg-white/20 border-l-4' : 'hover:bg-white/10'
              } ${log.status === 'error' ? 'border-red-500/50' : 'border-green-500/50'}`}
            >
              <div className="flex items-start gap-4">
                <div className={`flex-shrink-0 p-2 rounded-lg ${log.status === 'error' ? 'bg-red-500/20' : 'bg-green-500/20'}`}>
                  {log.status === 'error' ? (
                    <AlertCircle size={20} className="text-red-400" />
                  ) : (
                    <CheckCircle size={20} className="text-green-400" />
                  )}
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-2">
                    <code className="text-xs font-mono text-gray-400 bg-black/20 px-2 py-1 rounded">
                      {log.timestamp}
                    </code>
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                      log.status === 'error'
                        ? 'bg-red-500/30 text-red-200 border border-red-500/50'
                        : 'bg-green-500/30 text-green-200 border border-green-500/50'
                    }`}>
                      {log.status === 'error' ? 'ERROR 500' : 'OK 200'}
                    </span>
                  </div>
                  <p className="font-mono text-sm text-gray-200 line-clamp-2">
                    {log.message}
                  </p>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}