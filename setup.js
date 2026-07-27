const fs = require('fs');
const path = require('path');

const files = {
  "package.json": JSON.stringify({
    "name": "codeclair",
    "version": "1.0.0",
    "private": true,
    "scripts": {
      "dev": "next dev",
      "build": "next build",
      "start": "next start",
      "lint": "next lint"
    },
    "dependencies": {
      "@ai-sdk/google": "^1.1.0",
      "@babel/parser": "^7.26.0",
      "@babel/traverse": "^7.26.0",
      "@monaco-editor/react": "^4.6.0",
      "ai": "^4.1.0",
      "clsx": "^2.1.1",
      "framer-motion": "^12.0.0",
      "lucide-react": "^0.474.0",
      "next": "15.1.6",
      "next-themes": "^0.4.4",
      "react": "^19.0.0",
      "react-dom": "^19.0.0",
      "tailwind-merge": "^3.0.1",
      "zod": "^3.24.1",
      "zustand": "^5.0.3"
    },
    "devDependencies": {
      "@types/babel__traverse": "^7.20.6",
      "@types/node": "^22.0.0",
      "@types/react": "^19.0.0",
      "@types/react-dom": "^19.0.0",
      "postcss": "^8.5.0",
      "tailwindcss": "^3.4.17",
      "typescript": "^5.7.0"
    }
  }, null, 2),

  "tsconfig.json": JSON.stringify({
    "compilerOptions": {
      "target": "ES2017",
      "lib": ["dom", "dom.iterable", "esnext"],
      "allowJs": true,
      "skipLibCheck": true,
      "strict": true,
      "noEmit": true,
      "esModuleInterop": true,
      "module": "esnext",
      "moduleResolution": "bundler",
      "resolveJsonModule": true,
      "isolatedModules": true,
      "jsx": "preserve",
      "incremental": true,
      "plugins": [{ "name": "next" }],
      "paths": {
        "@/*": ["./src/*"]
      }
    },
    "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
    "exclude": ["node_modules"]
  }, null, 2),

  "tailwind.config.ts": `import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        border: "var(--border)",
        card: "var(--card)",
      },
    },
  },
  plugins: [],
};
export default config;`,

  "postcss.config.js": `module.exports = {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
};`,

  "src/app/globals.css": `@tailwind base;
@tailwind components;
@tailwind utilities;

:root {
  --background: #0d1117;
  --foreground: #f0f6fc;
  --border: #30363d;
  --card: #161b22;
}

body {
  color: var(--foreground);
  background: var(--background);
  font-family: system-ui, -apple-system, sans-serif;
  overflow: hidden;
}`,

  "src/types/index.ts": `import { z } from 'zod';

export type Language = 'javascript' | 'python';

export interface ASTMetadata {
  functions: string[];
  classes: string[];
  variables: string[];
  imports: string[];
  returns: string[];
  loops: string[];
  exceptions: string[];
}

export const explanationSchema = z.object({
  summary: z.string().describe("High-level purpose of the code snippet"),
  stepByStep: z.array(z.string()).describe("Detailed step-by-step logic breakdown"),
  functions: z.array(z.object({
    name: z.string(),
    purpose: z.string(),
    parameters: z.array(z.string())
  })).describe("Functions detected in the code and their descriptions"),
  complexity: z.object({
    time: z.string().describe("Time complexity (e.g. O(n), O(1), or 'Unable to determine confidently')"),
    space: z.string().describe("Space complexity (e.g. O(1), O(n))"),
    reasoning: z.string().describe("Technical reasoning behind the complexity estimate")
  }),
  confidence: z.enum(["High", "Medium", "Low"]).describe("Confidence level in the analysis"),
  optimizedCode: z.string().describe("Refactored and optimized version of the provided code"),
  possibleImprovements: z.array(z.string()).describe("List of potential readability, security, or performance improvements")
});

export type CodeExplanation = z.infer<typeof explanationSchema>;

export interface SnippetHistory {
  id: string;
  title: string;
  code: string;
  language: Language;
  explanation: CodeExplanation;
  timestamp: number;
}`,

  "src/lib/ast-parser.ts": `import { parse } from '@babel/parser';
import traverse from '@babel/traverse';
import { ASTMetadata, Language } from '@/types';

export function parseAST(code: string, language: Language): ASTMetadata {
  const metadata: ASTMetadata = {
    functions: [],
    classes: [],
    variables: [],
    imports: [],
    returns: [],
    loops: [],
    exceptions: []
  };

  if (!code.trim()) return metadata;

  if (language === 'javascript') {
    try {
      const ast = parse(code, {
        sourceType: 'module',
        plugins: ['jsx', 'typescript']
      });

      traverse(ast, {
        FunctionDeclaration(path) {
          if (path.node.id?.name) metadata.functions.push(path.node.id.name);
        },
        ArrowFunctionExpression(path) {
          if (path.parent.type === 'VariableDeclarator' && 'name' in path.parent.id) {
            metadata.functions.push(path.parent.id.name as string);
          }
        },
        ClassDeclaration(path) {
          if (path.node.id?.name) metadata.classes.push(path.node.id.name);
        },
        VariableDeclarator(path) {
          if ('name' in path.node.id) metadata.variables.push(path.node.id.name as string);
        },
        ImportDeclaration(path) {
          metadata.imports.push(path.node.source.value);
        },
        ReturnStatement() {
          metadata.returns.push('return_statement');
        },
        ForStatement() { metadata.loops.push('for_loop'); },
        WhileStatement() { metadata.loops.push('while_loop'); },
        TryStatement() { metadata.exceptions.push('try_catch'); }
      });
    } catch {
      // AST parse error fallback for incomplete or malformed code
    }
  } else if (language === 'python') {
    // Structural heuristic extraction for Python
    const lines = code.split('\\n');
    lines.forEach(line => {
      const trimmed = line.trim();
      if (trimmed.startsWith('def ')) {
        const name = trimmed.split(' ')[1]?.split('(')[0];
        if (name) metadata.functions.push(name);
      } else if (trimmed.startsWith('class ')) {
        const name = trimmed.split(' ')[1]?.split('(')[0]?.split(':')[0];
        if (name) metadata.classes.push(name);
      } else if (trimmed.startsWith('import ') || trimmed.startsWith('from ')) {
        metadata.imports.push(trimmed);
      } else if (trimmed.startsWith('for ')) {
        metadata.loops.push('for_loop');
      } else if (trimmed.startsWith('while ')) {
        metadata.loops.push('while_loop');
      } else if (trimmed.startsWith('except') || trimmed.startsWith('try:')) {
        metadata.exceptions.push('try_except');
      }
    });
  }

  return metadata;
}`,

  "src/store/useCodeStore.ts": `import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { CodeExplanation, Language, SnippetHistory } from '@/types';

interface CodeState {
  code: string;
  language: Language;
  isAnalyzing: boolean;
  activeTab: 'explanation' | 'diff';
  currentExplanation: CodeExplanation | null;
  history: SnippetHistory[];
  error: string | null;
  
  setCode: (code: string) => void;
  setLanguage: (language: Language) => void;
  setActiveTab: (tab: 'explanation' | 'diff') => void;
  analyzeCode: () => Promise<void>;
  loadHistoryItem: (item: SnippetHistory) => void;
  deleteHistoryItem: (id: string) => void;
  clearHistory: () => void;
}

const DEFAULT_JS = \`// Example: Binary Search Algorithm
function binarySearch(arr, target) {
  let left = 0;
  let right = arr.length - 1;

  while (left <= right) {
    const mid = Math.floor((left + right) / 2);
    if (arr[mid] === target) return mid;
    if (arr[mid] < target) left = mid + 1;
    else right = mid - 1;
  }

  return -1;
}\`;

export const useCodeStore = create<CodeState>()(
  persist(
    (set, get) => ({
      code: DEFAULT_JS,
      language: 'javascript',
      isAnalyzing: false,
      activeTab: 'explanation',
      currentExplanation: null,
      history: [],
      error: null,

      setCode: (code) => set({ code }),
      setLanguage: (language) => set({ language }),
      setActiveTab: (activeTab) => set({ activeTab }),

      analyzeCode: async () => {
        const { code, language, history } = get();
        if (!code.trim()) {
          set({ error: 'Please enter code before analyzing.' });
          return;
        }

        set({ isAnalyzing: true, error: null });

        try {
          const response = await fetch('/api/explain', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ code, language }),
          });

          if (!response.ok) {
            const errData = await response.json();
            throw new Error(errData.error || 'Failed to generate explanation');
          }

          const data: CodeExplanation = await response.json();

          const newSnippet: SnippetHistory = {
            id: crypto.randomUUID(),
            title: \`\${language.toUpperCase()} Snippet (\${data.functions[0]?.name || 'Script'})\`,
            code,
            language,
            explanation: data,
            timestamp: Date.now()
          };

          set({
            currentExplanation: data,
            history: [newSnippet, ...history].slice(0, 20),
            isAnalyzing: false
          });
        } catch (err: any) {
          set({ error: err.message || 'An unexpected error occurred.', isAnalyzing: false });
        }
      },

      loadHistoryItem: (item) => {
        set({
          code: item.code,
          language: item.language,
          currentExplanation: item.explanation,
          error: null
        });
      },

      deleteHistoryItem: (id) => {
        set({ history: get().history.filter(h => h.id !== id) });
      },

      clearHistory: () => set({ history: [] })
    }),
    { name: 'codeclair-storage' }
  )
);`,

  "src/app/api/explain/route.ts": `import { generateObject } from 'ai';
import { google } from '@ai-sdk/google';
import { NextResponse } from 'next/server';
import { explanationSchema } from '@/types';
import { parseAST } from '@/lib/ast-parser';

export async function POST(req: Request) {
  try {
    const { code, language } = await req.json();

    if (!code || typeof code !== 'string') {
      return NextResponse.json({ error: 'Invalid or empty code provided.' }, { status: 400 });
    }

    if (code.length > 8000) {
      return NextResponse.json({ error: 'Code size exceeds maximum limit of 8000 characters.' }, { status: 400 });
    }

    // 1. AST Analysis for Hallucination Prevention
    const astMetadata = parseAST(code, language);

    // 2. Strict Grounded Prompting
    const systemInstruction = \`You are an expert software engineer specializing in code explanations.

RULES TO PREVENT HALLUCINATIONS:
1. Explain ONLY what exists in the provided source code.
2. Never invent functionality, external dependencies, or unstated business logic.
3. Use the provided AST metadata as verified structural ground truth.
4. If time or space complexity cannot be determined with 100% certainty, explicitly set time/space to "Unable to determine confidently". Never guess.
5. Provide a refactored 'optimizedCode' that improves readability, efficiency, or formatting without changing the original output/behavior.
6. Return valid JSON adhering strictly to the schema.\`;

    const userPrompt = \`
Language: \${language}

AST Structural Metadata:
\${JSON.stringify(astMetadata, null, 2)}

Source Code:
\`\`\`\${language}
\${code}
\`\`\`\`;

    // 3. Call Gemini 2.5 Flash via AI SDK
    const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_GENERATIVE_AI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: 'GEMINI_API_KEY is not configured in .env.local.' }, { status: 500 });
    }

    const { object } = await generateObject({
      model: google('gemini-2.5-flash'),
      system: systemInstruction,
      prompt: userPrompt,
      schema: explanationSchema,
      temperature: 0.1, // Low temperature to maximize factual precision
    });

    return NextResponse.json(object);

  } catch (err: any) {
    console.error('Gemini API Error:', err);
    return NextResponse.json(
      { error: err.message || 'Failed to process AI code explanation.' },
      { status: 500 }
    );
  }
}`,

  "src/components/CodeEditor.tsx": `'use client';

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
          language={language}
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
};`,

  "src/components/DiffViewer.tsx": `'use client';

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
};`,

  "src/components/ExplanationPanel.tsx": `'use client';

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
          className={\`flex items-center gap-2 py-3 px-4 text-xs font-medium border-b-2 transition \${
            activeTab === 'explanation'
              ? 'border-blue-500 text-blue-400'
              : 'border-transparent text-gray-400 hover:text-gray-200'
          }\`}
        >
          <Layers className="w-3.5 h-3.5" />
          AI Explanation
        </button>
        <button
          onClick={() => setActiveTab('diff')}
          className={\`flex items-center gap-2 py-3 px-4 text-xs font-medium border-b-2 transition \${
            activeTab === 'diff'
              ? 'border-blue-500 text-blue-400'
              : 'border-transparent text-gray-400 hover:text-gray-200'
          }\`}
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
};`,

  "src/components/HistorySidebar.tsx": `'use client';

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
};`,

  "src/app/page.tsx": `'use client';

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
}`,

  "src/app/layout.tsx": `import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'CodeClair - Production AI Code Explainer',
  description: 'Grounded AI Code Explainer using Gemini 2.5 Flash & AST analysis',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body>{children}</body>
    </html>
  );
}`,

  "README.md": `# CodeClair - AI Powered Code Explainer

CodeClair is a production-grade SaaS developer application that produces accurate, beginner-friendly explanations for Python and JavaScript code snippets using Google Gemini 2.5 Flash.

## Core Features
- **Monaco Editor Integration**: Native dark-theme editor with syntax highlighting and automatic language handling.
- **AST Hallucination Prevention**: Pre-analyzes code structure with Babel/AST parsers before querying Gemini.
- **Complexity Estimation**: Estimates Time & Space complexity ($O(n)$, $O(1)$) with explicitly strictly enforced ground-truth logic.
- **AI Refactoring & GitHub-Style Diff Viewer**: Displays side-by-side comparison between original and optimized code.
- **History Management**: Automatically saves snippets and explanations in LocalStorage/IndexedDB via Zustand persist.

## Architecture & Setup
1. Run \`npm install\`
2. Set your \`GEMINI_API_KEY\` in \`.env.local\`
3. Run \`npm run dev\`
`
};

console.log("Generating CodeClair Next.js Application files...");

Object.entries(files).forEach(([filePath, content]) => {
  const fullPath = path.join(process.cwd(), filePath);
  const dir = path.dirname(fullPath);
  
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  
  fs.writeFileSync(fullPath, content.trim() + '\n', 'utf8');
  console.log(`Created: ${filePath}`);
});

console.log("\nAll project files generated successfully!");
console.log("Next steps:\n1. npm install\n2. Add GEMINI_API_KEY to .env.local\n3. npm run dev");