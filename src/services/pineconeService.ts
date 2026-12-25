/**
 * Pinecone Vector Retrieval Service interface for a future integration.
 *
 * This service is not connected.
 * Local threat definitions are stored in memory/local bundle.
 * No vector databases or external embeddings are called.
 */

export interface PineconeQueryPayload {
  embeddingVector?: number[];
  queryText: string;
  topK: number;
}

export interface PineconeServiceStatus {
  isAvailable: boolean;
  status: 'not_connected';
  phase: 'Phase 2';
  targetIndex: string;
  reason: string;
}

export class PineconeService {
  public readonly isAvailable: boolean = false;
  public readonly status = 'not_connected' as const;
  public readonly phase = 'Phase 2' as const;
  public readonly targetIndex = 'kural-kavasam-uae-threat-kb';

  public getStatus(): PineconeServiceStatus {
    return {
      isAvailable: false,
      status: 'not_connected',
      phase: 'Phase 2',
      targetIndex: this.targetIndex,
      reason: 'Pinecone RAG is not connected; the live scan request uses the configured n8n endpoint.',
    };
  }

  /**
   * Throws an explicit error until the Pinecone integration is connected.
   */
  public async querySimilarScams(_payload: PineconeQueryPayload): Promise<never> {
    throw new Error(
      'Pinecone Vector Retrieval is not connected. The scan flow uses the configured n8n endpoint and built-in rules as a network fallback.'
    );
  }
}

export const pineconeService = new PineconeService();
