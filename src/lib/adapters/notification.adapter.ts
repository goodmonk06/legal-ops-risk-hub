/**
 * Notification Adapter Interface
 *
 * Allows pluggable notification providers (Email, Slack, Webhook, SMS, etc.)
 */

export interface NotificationPayload {
  recipient: string
  title: string
  message: string
  metadata?: Record<string, any>
}

export interface NotificationResult {
  success: boolean
  messageId?: string
  error?: string
}

export interface INotificationAdapter {
  /**
   * Send a notification through this adapter
   */
  send(payload: NotificationPayload): Promise<NotificationResult>

  /**
   * Validate that the adapter is properly configured
   */
  isConfigured(): boolean

  /**
   * Get the adapter name
   */
  getName(): string
}

/**
 * Console adapter - logs notifications to console (for development)
 */
export class ConsoleNotificationAdapter implements INotificationAdapter {
  getName(): string {
    return 'console'
  }

  isConfigured(): boolean {
    return true
  }

  async send(payload: NotificationPayload): Promise<NotificationResult> {
    console.log('📧 [Notification]', {
      recipient: payload.recipient,
      title: payload.title,
      message: payload.message,
      metadata: payload.metadata,
    })

    return {
      success: true,
      messageId: `console-${Date.now()}`,
    }
  }
}

/**
 * Email adapter - sends notifications via email
 */
export class EmailNotificationAdapter implements INotificationAdapter {
  constructor(
    private config: {
      host: string
      port: number
      user: string
      password: string
      from: string
    }
  ) {}

  getName(): string {
    return 'email'
  }

  isConfigured(): boolean {
    return !!(this.config.host && this.config.user && this.config.password)
  }

  async send(payload: NotificationPayload): Promise<NotificationResult> {
    if (!this.isConfigured()) {
      return {
        success: false,
        error: 'Email adapter not configured',
      }
    }

    // TODO: Implement actual email sending (nodemailer, sendgrid, etc.)
    console.log('📧 [Email] Would send to:', payload.recipient)

    return {
      success: true,
      messageId: `email-${Date.now()}`,
    }
  }
}

/**
 * Webhook adapter - sends notifications via HTTP webhook
 */
export class WebhookNotificationAdapter implements INotificationAdapter {
  constructor(private webhookUrl: string) {}

  getName(): string {
    return 'webhook'
  }

  isConfigured(): boolean {
    return !!this.webhookUrl
  }

  async send(payload: NotificationPayload): Promise<NotificationResult> {
    if (!this.isConfigured()) {
      return {
        success: false,
        error: 'Webhook URL not configured',
      }
    }

    try {
      const response = await fetch(this.webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      if (!response.ok) {
        return {
          success: false,
          error: `Webhook returned ${response.status}`,
        }
      }

      return {
        success: true,
        messageId: `webhook-${Date.now()}`,
      }
    } catch (error: any) {
      return {
        success: false,
        error: error.message,
      }
    }
  }
}

/**
 * Notification service that manages multiple adapters
 */
export class NotificationService {
  private adapters: Map<string, INotificationAdapter> = new Map()

  registerAdapter(adapter: INotificationAdapter) {
    this.adapters.set(adapter.getName(), adapter)
  }

  async send(
    channel: string,
    payload: NotificationPayload
  ): Promise<NotificationResult> {
    const adapter = this.adapters.get(channel.toLowerCase())

    if (!adapter) {
      return {
        success: false,
        error: `No adapter registered for channel: ${channel}`,
      }
    }

    if (!adapter.isConfigured()) {
      return {
        success: false,
        error: `Adapter ${channel} is not configured`,
      }
    }

    return adapter.send(payload)
  }

  getAvailableChannels(): string[] {
    return Array.from(this.adapters.keys()).filter((channel) =>
      this.adapters.get(channel)?.isConfigured()
    )
  }
}

// Global singleton instance
export const notificationService = new NotificationService()

// Register default adapters
notificationService.registerAdapter(new ConsoleNotificationAdapter())
