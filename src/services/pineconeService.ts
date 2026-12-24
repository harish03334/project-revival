/**
 * Pinecone Vector Retrieval Service Interface (Phase 2 Roadmap)
 *
 * IMPORTANT: This service is explicitly NOT CONNECTED in Phase 1.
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
      reason: 'Phase 1 relies on locally bundled UAE cyber-threat knowledge and rules. Pinecone RAG semantic search is reserved for Phase 2.',
    };
  }

  /**
   * Stub for Phase 2 implementation.
   * Throws explicit error if invoked in Phase 1 to prevent false impressions.
   */
  public async querySimilarScams(_payload: PineconeQueryPayload): Promise<never> {
    throw new Error(
      'Pinecone Vector Retrieval Service is not connected in Phase 1. Bundled local rules are active.'
    );
  }
}

export const pineconeService = new PineconeService();
