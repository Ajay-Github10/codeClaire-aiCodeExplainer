import { create } from 'zustand';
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

// --- NEW: Language Detection Heuristic ---
function detectLanguage(code: string): 'javascript' | 'python' {
  const jsKeywords = /(const |let |var |function |=>|console\.log|export |import \{|===|catch\s*\()/g;
  const pyKeywords = /(def |class |print\(|import |from .* import |elif |except:|pass\n|True|False|None)/g;
  
  const jsScore = (code.match(jsKeywords) || []).length;
  const pyScore = (code.match(pyKeywords) || []).length;
  
  // Default to JavaScript if tied or zero score
  return pyScore > jsScore ? 'python' : 'javascript';
}
// -----------------------------------------

const DEFAULT_JS = `// Example: Binary Search Algorithm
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
}`;

export const useCodeStore = create<CodeState>()(
  persist(
    (set, get) => ({
      code: DEFAULT_JS,
      language: 'auto', // Default to auto-detect
      isAnalyzing: false,
      activeTab: 'explanation',
      currentExplanation: null,
      history: [],
      error: null,

      setCode: (code) => set({ code }),
      setLanguage: (language) => set({ language }),
      setActiveTab: (activeTab) => set({ activeTab }),

      analyzeCode: async () => {
        const { code, history } = get();
        let { language } = get();

        if (!code.trim()) {
          set({ error: 'Please enter code before analyzing.' });
          return;
        }

        // --- NEW: Resolve 'auto' language before API call ---
        if (language === 'auto') {
          language = detectLanguage(code);
          set({ language }); // Update UI & Monaco immediately
        }
        // ----------------------------------------------------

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
            title: `${language.toUpperCase()} Snippet (${data.functions[0]?.name || 'Script'})`,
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
);