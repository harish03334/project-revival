/**
 * Gemini AI Service Interface (Phase 2 Roadmap)
 *
 * IMPORTANT: This service is explicitly NOT CONNECTED in Phase 1.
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
      reason: 'Phase 1 development strategy prioritizes 100% local, deterministic, privacy-preserving rule evaluations without external API keys or cloud dependencies.',
    };
  }

  /**
   * Stub for Phase 2 implementation.
   * Throws explicit error if invoked in Phase 1 to prevent false impressions.
   */
  public async analyzeWithAI(_payload: GeminiAnalysisPayload): Promise<never> {
    throw new Error(
      'Gemini AI Service is not connected in Phase 1. The application operates using the local deterministic rule engine.'
    );
  }
}

export const geminiService = new GeminiService();
