'use client';

import React from 'react';
import Editor from '@monaco-editor/react';
import { useCodeStore } from '@/store/useCodeStore';
import { Code2, Play, Sparkles } from 'lucide-react';

export const CodeEditor: React.FC = () => {
  const { code, language, isAnalyzing, setCode, setLanguage, analyzeCode } = useCodeStore();

  return (
    <div className="flex flex-col h-full bg-[#161b22] border-r border-[#30363d]">
      {/* Editor Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-[#0d1117] border-b border-[#30363d]">
        <div className="flex items-center gap-2">
          <Code2 className="w-5 h-5 text-blue-400" />
          <span className="font-semibold text-sm">Source Code</span>
        </div>

        <div className="flex items-center gap-3">
         <select
            value={language}
            onChange={(e) => setLanguage(e.target.value as any)}
            className="bg-[#21262d] text-xs font-medium border border-[#30363d] rounded-md px-3 py-1.5 text-gray-200 outline-none focus:ring-1 focus:ring-blue-500"
          >
            <option value="auto">✨ Auto-detect</option>
            <option value="javascript">JavaScript</option>
            <option value="python">Python</option>
          </select>

          <button
            onClick={analyzeCode}
            disabled={isAnalyzing}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold px-4 py-1.5 rounded-md transition disabled:opacity-50"
          >
            {isAnalyzing ? (
              <>
                <Sparkles className="w-3.5 h-3.5 animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-current" />
                Explain Code
              </>
            )}
          </button>
        </div>
      </div>

      {/* Monaco Editor Container */}
      <div className="flex-1 overflow-hidden pt-2">
      <Editor
          height="100%"
          // If language is 'auto', fallback to 'plaintext' so Monaco doesn't complain
          language={language === 'auto' ? 'plaintext' : language}
          theme="vs-dark"
          value={code}
          onChange={(val) => setCode(val || '')}
          options={{
            minimap: { enabled: false },
            fontSize: 13,
            lineNumbers: 'on',
            scrollBeyondLastLine: false,
            automaticLayout: true,
            padding: { top: 10, bottom: 10 },
          }}
        />
      </div>
    </div>
  );
};
