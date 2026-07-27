'use client';

import React from 'react';
import { DiffEditor } from '@monaco-editor/react';
import { useCodeStore } from '@/store/useCodeStore';

export const DiffViewer: React.FC = () => {
  const { code, language, currentExplanation } = useCodeStore();

  if (!currentExplanation) {
    return (
      <div className="p-8 text-center text-gray-400 text-sm">
        Run an explanation first to generate optimized code comparison.
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-[#161b22]">
      <div className="px-4 py-2.5 bg-[#0d1117] border-b border-[#30363d] flex justify-between text-xs font-mono text-gray-400">
        <span>Original Code</span>
        <span>Optimized Code</span>
      </div>
      <div className="flex-1 overflow-hidden">
        <DiffEditor
          height="100%"
          language={language}
          theme="vs-dark"
          original={code}
          modified={currentExplanation.optimizedCode}
          options={{
            readOnly: true,
            minimap: { enabled: false },
            renderSideBySide: true,
            automaticLayout: true,
            fontSize: 13,
          }}
        />
      </div>
    </div>
  );
};
