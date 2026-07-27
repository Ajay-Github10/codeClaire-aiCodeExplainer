import { generateObject } from 'ai';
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
    const systemInstruction = `You are an expert software engineer specializing in code explanations.

RULES TO PREVENT HALLUCINATIONS:
1. Explain ONLY what exists in the provided source code.
2. Never invent functionality, external dependencies, or unstated business logic.
3. Use the provided AST metadata as verified structural ground truth.
4. If time or space complexity cannot be determined with 100% certainty, explicitly set time/space to "Unable to determine confidently". Never guess.
5. Provide a refactored 'optimizedCode' that improves readability, efficiency, or formatting without changing the original output/behavior.
6. Return valid JSON adhering strictly to the schema.`;

    const userPrompt = `
Language: ${language}

AST Structural Metadata:
${JSON.stringify(astMetadata, null, 2)}

Source Code:
\`\`\`${language}
${code}
\`\`\`
`;

    // 3. Call Gemini 2.5 Flash via AI SDK
    const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_GENERATIVE_AI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: 'GEMINI_API_KEY is not configured in .env.local.' }, { status: 500 });
    }

    const { object } = await generateObject({
      model: google('gemini-3.6-flash'), // Universal alias
      system: systemInstruction,
      prompt: userPrompt,
      schema: explanationSchema,
      temperature: 0.1, 
    });

    return NextResponse.json(object);

  } catch (err: any) {
    console.error('Gemini API Error:', err);
    return NextResponse.json(
      { error: err.message || 'Failed to process AI code explanation.' },
      { status: 500 }
    );
  }
}