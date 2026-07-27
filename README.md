# CodeClair - AI Powered Code Explainer

CodeClair is a production-grade SaaS developer application that produces accurate, beginner-friendly explanations for Python and JavaScript code snippets using Google Gemini 2.5 Flash.

## Core Features
- **Monaco Editor Integration**: Native dark-theme editor with syntax highlighting and automatic language handling.
- **AST Hallucination Prevention**: Pre-analyzes code structure with Babel/AST parsers before querying Gemini.
- **Complexity Estimation**: Estimates Time & Space complexity ($O(n)$, $O(1)$) with explicitly strictly enforced ground-truth logic.
- **AI Refactoring & GitHub-Style Diff Viewer**: Displays side-by-side comparison between original and optimized code.
- **History Management**: Automatically saves snippets and explanations in LocalStorage/IndexedDB via Zustand persist.

## Architecture & Setup
1. Run `npm install`
2. Set your `GEMINI_API_KEY` in `.env.local`
3. Run `npm run dev`
