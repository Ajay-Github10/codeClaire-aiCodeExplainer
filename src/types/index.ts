import { z } from 'zod';

export type Language = 'javascript' | 'python' | 'auto';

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
}
