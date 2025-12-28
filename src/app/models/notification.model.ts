export type NotificationType = 'Info' | 'Warning' | 'Success' | 'Error';

export interface Notification {
  id: number;
  title: string;
  content: string;
  type: NotificationType;
  createdAt: string;
  expiresAt?: string | null;
}

