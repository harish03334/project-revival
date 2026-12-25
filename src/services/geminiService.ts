/**
 * Gemini AI service interface for a future integration.
 *
 * This service is not connected.
 * Local deterministic rules handle cyber-threat analysis.
 * No API keys or external AI calls are executed.
 */

export interface GeminiAnalysisPayload {
  input: string;
  language: string;
  context?: string;
}

export interface GeminiServiceStatus {
  isAvailable: boolean;
  status: 'not_connected';
  phase: 'Phase 2';
  targetModel: string;
  reason: string;
}

export class GeminiService {
  public readonly isAvailable: boolean = false;
  public readonly status = 'not_connected' as const;
  public readonly phase = 'Phase 2' as const;
  public readonly targetModel = 'gemini-2.5-flash';

  public getStatus(): GeminiServiceStatus {
    return {
      isAvailable: false,
      status: 'not_connected',
      phase: 'Phase 2',
      targetModel: this.targetModel,
      reason: 'The current scan flow uses the configured knowledge-check endpoint and built-in rules; Gemini is not connected.',
    };
  }

  /**
   * Throws an explicit error until the Gemini integration is connected.
   */
  public async analyzeWithAI(_payload: GeminiAnalysisPayload): Promise<never> {
    throw new Error(
      'Gemini AI is not connected. The scan flow uses the configured knowledge-check endpoint and built-in rules as a network fallback.'
    );
  }
}

export const geminiService = new GeminiService();
