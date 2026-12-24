/**
 * Community Threat Broadcast & Notification Service (Phase 2 Roadmap)
 *
 * Designed to broadcast emerging UAE-wide scam trends and alert subscribers.
 * Marked as Phase 2 (Not Connected).
 */

export interface ScamAlertNotification {
  id: string;
  timestamp: string;
  title: string;
  alertLevel: 'warning' | 'urgent';
  emirateAffected: string;
}

export class NotificationService {
  public readonly isConnected = false;
  public readonly phase = 'Phase 2' as const;

  public getStatus() {
    return {
      isConnected: false,
      phase: 'Phase 2',
      status: 'not_connected',
      channel: 'Push / SMS Gateway',
      note: 'Live notification pipeline will connect to TDRA/eCrime public scam advisory feeds in Phase 2.',
    };
  }

  public async subscribeToAlerts(_contactInfo: string): Promise<never> {
    throw new Error('Notification subscription service is not active in Phase 1.');
  }
}

export const notificationService = new NotificationService();
