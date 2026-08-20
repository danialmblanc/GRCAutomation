import axios from 'axios';

export type NotificationChannel = 'google-chat' | 'slack' | 'teams';

export interface NotificationPayload {
  title: string;
  message: string;
  status: 'info' | 'warning' | 'error' | 'success';
  metadata?: Record<string, any>;
}

export class NotificationService {
  private static googleChatWebhook = process.env.GOOGLE_CHAT_WEBHOOK_URL;

  static async notify(payload: NotificationPayload, channels: NotificationChannel[] = ['google-chat']) {
    const promises = channels.map(channel => {
      switch (channel) {
        case 'google-chat':
          return this.sendToGoogleChat(payload);
        case 'slack':
          return this.sendToSlack(payload);
        case 'teams':
          return this.sendToTeams(payload);
        default:
          return Promise.resolve();
      }
    });

    return Promise.allSettled(promises);
  }

  private static async sendToGoogleChat(payload: NotificationPayload) {
    if (!this.googleChatWebhook) {
      console.warn('Google Chat Webhook URL not configured');
      return;
    }

    const color = payload.status === 'error' ? '#FF0000' : payload.status === 'warning' ? '#FFA500' : '#00FF00';

    const card = {
      cards: [
        {
          header: {
            title: `GRC Alert: ${payload.title}`,
            subtitle: payload.status.toUpperCase(),
          },
          sections: [
            {
              widgets: [
                {
                  textParagraph: {
                    text: payload.message,
                  },
                },
              ],
            },
          ],
        },
      ],
    };

    try {
      await axios.post(this.googleChatWebhook, card);
    } catch (error) {
      console.error('Failed to send Google Chat notification:', error);
    }
  }

  private static async sendToSlack(payload: NotificationPayload) {
    // Placeholder for Slack integration
    console.log('Slack notification (stub):', payload.message);
  }

  private static async sendToTeams(payload: NotificationPayload) {
    // Placeholder for Teams integration
    console.log('Teams notification (stub):', payload.message);
  }
}
