import type { AnalysisResult } from './analyzer';
import { analyzeResume } from './analyzer';

export interface LlmConfig {
  provider: 'mock' | 'openai' | 'gemini';
  apiKey: string;
  customPrompt?: string;
}

const DEFAULT_SYSTEM_PROMPT = `You are an expert ATS (Applicant Tracking System) resume auditor and senior recruiter.
Analyze the provided resume and optional job description.
Return a valid JSON object matching this TypeScript interface exactly, with no markdown wrappers (no \`\`\`json etc) and no text outside the JSON:

interface AnalysisResult {
  atsScore: number; // 0 to 100
  keywordMatch: number; // 0 to 100
  readabilityScore: number; // 0 to 100
  lengthScore: number; // 0 to 100
  wordCount: number;
  presentSkills: string[];
  missingSkills: string[];
  suggestions: {
    id: string;
    title: string;
    body: string;
    category: "critical" | "warning" | "good";
  }[];
  improvedResume: string; // Plain text full resume with improved STAR bullet points
  bulletRewrites: {
    original: string;
    improved: string;
    applied: boolean;
  }[];
}

Ensure bullet point rewrites are action-oriented, quantify results where possible (even if estimating metrics), and weave in missing keywords. Do not alter core personal information.`;

export async function runAIAudit(
  resumeText: string,
  jobDescriptionText: string,
  config: LlmConfig
): Promise<AnalysisResult> {
  if (config.provider === 'mock' || !config.apiKey.trim()) {
    // Artificial delay to simulate real network request
    await new Promise(resolve => setTimeout(resolve, 1500));
    return analyzeResume(resumeText, jobDescriptionText);
  }

  const promptText = `
RESUME TEXT:
"""
${resumeText}
"""

JOB DESCRIPTION (OPTIONAL):
"""
${jobDescriptionText}
"""

Please audit and return the JSON object.
`;

  try {
    if (config.provider === 'openai') {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${config.apiKey}`
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          messages: [
            { role: 'system', content: config.customPrompt || DEFAULT_SYSTEM_PROMPT },
            { role: 'user', content: promptText }
          ],
          response_format: { type: 'json_object' }
        })
      });

      if (!response.ok) {
        const errInfo = await response.json().catch(() => ({}));
        throw new Error(errInfo.error?.message || `OpenAI returned status ${response.status}`);
      }

      const data = await response.json();
      const rawText = data.choices[0].message.content;
      return JSON.parse(rawText) as AnalysisResult;
    } 
    
    if (config.provider === 'gemini') {
      // Gemini API call structure
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${config.apiKey}`;
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          contents: [
            {
              role: 'user',
              parts: [
                { text: (config.customPrompt || DEFAULT_SYSTEM_PROMPT) + "\n\n" + promptText }
              ]
            }
          ],
          generationConfig: {
            responseMimeType: 'application/json'
          }
        })
      });

      if (!response.ok) {
        const errInfo = await response.json().catch(() => ({}));
        throw new Error(errInfo.error?.message || `Gemini returned status ${response.status}`);
      }

      const data = await response.json();
      const rawText = data.candidates[0].content.parts[0].text;
      return JSON.parse(rawText) as AnalysisResult;
    }

    throw new Error("Unsupported AI Provider selected.");
  } catch (error) {
    console.error("AI API Call failed, falling back to local analysis engine.", error);
    // Add custom warning indicating live AI failed
    const localResult = analyzeResume(resumeText, jobDescriptionText);
    localResult.suggestions.unshift({
      id: "api_key_error",
      title: "API Connection Failed",
      body: `Failed to fetch live AI feedback: ${(error as Error).message}. Displaying results from our high-fidelity local engine instead.`,
      category: "warning"
    });
    return localResult;
  }
}
