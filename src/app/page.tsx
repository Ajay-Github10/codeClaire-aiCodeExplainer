'use client';

import React from 'react';
import { CodeEditor } from '@/components/CodeEditor';
import { ExplanationPanel } from '@/components/ExplanationPanel';
import { HistorySidebar } from '@/components/HistorySidebar';
import { Sparkles, Github } from 'lucide-react';

export default function Home() {
  return (
    <div className="flex flex-col h-screen w-screen bg-[#0d1117] text-gray-100 overflow-hidden">
      {/* Navigation Header */}
      <header className="h-12 border-b border-[#30363d] bg-[#161b22] px-4 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-blue-600/20 rounded-md">
            <Sparkles className="w-4 h-4 text-blue-400" />
          </div>
          <span className="font-bold text-sm tracking-wide bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
            CodeClair AI
          </span>
          <span className="text-[10px] text-gray-500 bg-[#21262d] px-2 py-0.5 rounded border border-[#30363d]">
            Gemini 2.5 Flash
          </span>
        </div>

        <div className="flex items-center gap-3">
          <a
            href="https://github.com"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-gray-200 transition"
          >
            <Github className="w-4 h-4" />
            <span>GitHub</span>
          </a>
        </div>
      </header>

      {/* Main Workspace Layout */}
      <div className="flex flex-1 overflow-hidden">
        <HistorySidebar />
        <div className="flex-1 grid grid-cols-2 overflow-hidden">
          <CodeEditor />
          <ExplanationPanel />
        </div>
      </div>
    </div>
  );
}
