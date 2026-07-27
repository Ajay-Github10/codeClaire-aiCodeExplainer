'use client';

import React from 'react';
import { useCodeStore } from '@/store/useCodeStore';
import { DiffViewer } from './DiffViewer';
import { 
  Zap, 
  Clock, 
  HardDrive, 
  CheckCircle2, 
  AlertCircle, 
  Layers, 
  Sparkles,
  FileCode2,
  Code2
} from 'lucide-react';

export const ExplanationPanel: React.FC = () => {
  const { currentExplanation, isAnalyzing, error, activeTab, setActiveTab } = useCodeStore();

  if (error) {
    return (
      <div className="p-6 bg-[#161b22] h-full flex flex-col items-center justify-center text-center">
        <AlertCircle className="w-10 h-10 text-red-400 mb-3" />
        <h3 className="text-base font-semibold text-gray-200">Analysis Failed</h3>
        <p className="text-xs text-gray-400 mt-1 max-w-sm">{error}</p>
      </div>
    );
  }

  if (isAnalyzing) {
    return (
      <div className="p-8 bg-[#161b22] h-full flex flex-col items-center justify-center text-center space-y-4">
        <div className="relative">
          <Sparkles className="w-10 h-10 text-blue-400 animate-spin" />
        </div>
        <div>
          <h3 className="text-sm font-semibold text-gray-200">Analyzing Code AST & Querying Gemini 2.5</h3>
          <p className="text-xs text-gray-400 mt-1">Extracting variables, function call trees, and complexity metrics...</p>
        </div>
      </div>
    );
  }

  if (!currentExplanation) {
    return (
      <div className="p-8 bg-[#161b22] h-full flex flex-col items-center justify-center text-center text-gray-400">
        <Code2 className="w-12 h-12 text-gray-600 mb-3" />
        <h3 className="text-sm font-semibold text-gray-300">No Code Analyzed Yet</h3>
        <p className="text-xs text-gray-500 mt-1 max-w-xs">
          Select Python or JavaScript code, then click "Explain Code" to generate structured AI insights.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-[#161b22] overflow-hidden">
      {/* Tab Navigation */}
      <div className="flex items-center px-4 bg-[#0d1117] border-b border-[#30363d]">
        <button
          onClick={() => setActiveTab('explanation')}
          className={`flex items-center gap-2 py-3 px-4 text-xs font-medium border-b-2 transition ${
            activeTab === 'explanation'
              ? 'border-blue-500 text-blue-400'
              : 'border-transparent text-gray-400 hover:text-gray-200'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          AI Explanation
        </button>
        <button
          onClick={() => setActiveTab('diff')}
          className={`flex items-center gap-2 py-3 px-4 text-xs font-medium border-b-2 transition ${
            activeTab === 'diff'
              ? 'border-blue-500 text-blue-400'
              : 'border-transparent text-gray-400 hover:text-gray-200'
          }`}
        >
          <FileCode2 className="w-3.5 h-3.5" />
          Diff Viewer (Optimized)
        </button>
      </div>

      {/* Main Tab Content */}
      <div className="flex-1 overflow-y-auto">
        {activeTab === 'diff' ? (
          <DiffViewer />
        ) : (
          <div className="p-6 space-y-6">
            {/* Top Cards: Complexity & Confidence */}
            <div className="grid grid-cols-3 gap-3">
              <div className="p-3 bg-[#0d1117] border border-[#30363d] rounded-lg">
                <div className="flex items-center gap-1.5 text-xs text-gray-400 mb-1">
                  <Clock className="w-3.5 h-3.5 text-blue-400" />
                  Time
                </div>
                <div className="text-sm font-mono font-semibold text-gray-100">
                  {currentExplanation.complexity.time}
                </div>
              </div>

              <div className="p-3 bg-[#0d1117] border border-[#30363d] rounded-lg">
                <div className="flex items-center gap-1.5 text-xs text-gray-400 mb-1">
                  <HardDrive className="w-3.5 h-3.5 text-purple-400" />
                  Space
                </div>
                <div className="text-sm font-mono font-semibold text-gray-100">
                  {currentExplanation.complexity.space}
                </div>
              </div>

              <div className="p-3 bg-[#0d1117] border border-[#30363d] rounded-lg">
                <div className="flex items-center gap-1.5 text-xs text-gray-400 mb-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  Confidence
                </div>
                <div className="text-sm font-semibold text-emerald-400">
                  {currentExplanation.confidence}
                </div>
              </div>
            </div>

            {/* Complexity Reasoning */}
            {currentExplanation.complexity.reasoning && (
              <div className="p-3.5 bg-[#0d1117] border border-[#30363d] rounded-lg text-xs text-gray-300 leading-relaxed">
                <span className="font-semibold text-gray-200">Complexity Note: </span>
                {currentExplanation.complexity.reasoning}
              </div>
            )}

            {/* Summary */}
            <section className="space-y-2">
              <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Program Overview</h4>
              <p className="text-sm text-gray-200 leading-relaxed bg-[#0d1117] p-4 rounded-lg border border-[#30363d]">
                {currentExplanation.summary}
              </p>
            </section>

            {/* Step by Step Breakdown */}
            <section className="space-y-3">
              <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Step-by-Step Logic</h4>
              <div className="space-y-2">
                {currentExplanation.stepByStep.map((step, idx) => (
                  <div key={idx} className="flex items-start gap-3 p-3 bg-[#0d1117] border border-[#30363d] rounded-lg">
                    <span className="flex items-center justify-center w-5 h-5 rounded-full bg-blue-500/10 text-blue-400 text-xs font-bold shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <p className="text-xs text-gray-300 leading-relaxed">{step}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* Functions Identified */}
            {currentExplanation.functions.length > 0 && (
              <section className="space-y-2">
                <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Key Functions</h4>
                <div className="grid gap-2">
                  {currentExplanation.functions.map((fn, idx) => (
                    <div key={idx} className="p-3 bg-[#0d1117] border border-[#30363d] rounded-lg text-xs">
                      <div className="font-mono text-blue-400 font-semibold mb-1">
                        {fn.name}({fn.parameters.join(', ')})
                      </div>
                      <div className="text-gray-300">{fn.purpose}</div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Suggested Improvements */}
            {currentExplanation.possibleImprovements.length > 0 && (
              <section className="space-y-2">
                <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Possible Improvements</h4>
                <ul className="space-y-1.5 list-disc list-inside text-xs text-gray-300 bg-[#0d1117] p-4 rounded-lg border border-[#30363d]">
                  {currentExplanation.possibleImprovements.map((imp, idx) => (
                    <li key={idx} className="leading-relaxed">{imp}</li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
