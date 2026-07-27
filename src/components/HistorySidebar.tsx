'use client';

import React from 'react';
import { useCodeStore } from '@/store/useCodeStore';
import { History, Trash2, Clock } from 'lucide-react';

export const HistorySidebar: React.FC = () => {
  const { history, loadHistoryItem, deleteHistoryItem, clearHistory } = useCodeStore();

  return (
    <div className="w-64 bg-[#0d1117] border-r border-[#30363d] flex flex-col h-full">
      <div className="p-3.5 border-b border-[#30363d] flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs font-semibold text-gray-200">
          <History className="w-4 h-4 text-blue-400" />
          Snippet History
        </div>
        {history.length > 0 && (
          <button
            onClick={clearHistory}
            className="text-[10px] text-gray-500 hover:text-red-400 transition"
          >
            Clear All
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-2 space-y-1.5">
        {history.length === 0 ? (
          <div className="p-4 text-center text-xs text-gray-500">
            No saved explanations yet.
          </div>
        ) : (
          history.map((item) => (
            <div
              key={item.id}
              onClick={() => loadHistoryItem(item)}
              className="group flex items-center justify-between p-2.5 rounded-md bg-[#161b22] hover:bg-[#21262d] border border-[#30363d] cursor-pointer transition"
            >
              <div className="overflow-hidden">
                <div className="text-xs font-medium text-gray-200 truncate">
                  {item.title}
                </div>
                <div className="flex items-center gap-1 text-[10px] text-gray-500 mt-1">
                  <Clock className="w-3 h-3" />
                  {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  deleteHistoryItem(item.id);
                }}
                className="opacity-0 group-hover:opacity-100 p-1 text-gray-500 hover:text-red-400 transition"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
