/**
 * Domain Events System
 *
 * Type-safe event system for cross-cutting concerns
 */

export type DomainEvent =
  | ContractCreatedEvent
  | ContractUpdatedEvent
  | ContractExpiring Event
  | ClauseAnalyzedEvent
  | HighRiskDetectedEvent
  | TaskCreatedEvent
  | TaskCompletedEvent
  | NotificationScheduledEvent

export interface ContractCreatedEvent {
  type: 'contract.created'
  contractId: string
  title: string
  counterpartyId: string
  contractType: string
  timestamp: Date
}

export interface ContractUpdatedEvent {
  type: 'contract.updated'
  contractId: string
  changes: Record<string, any>
  timestamp: Date
}

export interface ContractExpiringEvent {
  type: 'contract.expiring'
  contractId: string
  title: string
  endDate: Date
  daysUntilExpiry: number
  timestamp: Date
}

export interface ClauseAnalyzedEvent {
  type: 'clause.analyzed'
  contractId: string
  clauseCount: number
  highRiskCount: number
  timestamp: Date
}

export interface HighRiskDetectedEvent {
  type: 'risk.high_detected'
  contractId: string
  clauseId: string
  sectionName: string
  riskLevel: string
  timestamp: Date
}

export interface TaskCreatedEvent {
  type: 'task.created'
  taskId: string
  contractId?: string
  title: string
  dueDate?: Date
  timestamp: Date
}

export interface TaskCompletedEvent {
  type: 'task.completed'
  taskId: string
  contractId?: string
  completedBy?: string
  timestamp: Date
}

export interface NotificationScheduledEvent {
  type: 'notification.scheduled'
  notificationId: string
  notificationType: string
  scheduledFor: Date
  timestamp: Date
}

export type EventHandler<T extends DomainEvent = DomainEvent> = (
  event: T
) => void | Promise<void>

/**
 * Event bus for publishing and subscribing to domain events
 */
export class EventBus {
  private handlers: Map<string, EventHandler[]> = new Map()

  /**
   * Subscribe to an event type
   */
  on<T extends DomainEvent>(
    eventType: T['type'],
    handler: EventHandler<T>
  ): () => void {
    const handlers = this.handlers.get(eventType) || []
    handlers.push(handler as EventHandler)
    this.handlers.set(eventType, handlers)

    // Return unsubscribe function
    return () => {
      const currentHandlers = this.handlers.get(eventType) || []
      const index = currentHandlers.indexOf(handler as EventHandler)
      if (index > -1) {
        currentHandlers.splice(index, 1)
      }
    }
  }

  /**
   * Publish an event
   */
  async emit(event: DomainEvent): Promise<void> {
    const handlers = this.handlers.get(event.type) || []

    // Execute all handlers
    await Promise.all(
      handlers.map(async (handler) => {
        try {
          await handler(event)
        } catch (error) {
          console.error(`Error handling event ${event.type}:`, error)
        }
      })
    )
  }

  /**
   * Clear all handlers
   */
  clear(): void {
    this.handlers.clear()
  }

  /**
   * Get count of handlers for an event type
   */
  getHandlerCount(eventType: string): number {
    return (this.handlers.get(eventType) || []).length
  }
}

// Global event bus instance
export const eventBus = new EventBus()

// Example event handlers (can be extended)

eventBus.on('contract.created', async (event) => {
  console.log(`📄 Contract created: ${event.title}`)
})

eventBus.on('contract.expiring', async (event) => {
  console.log(
    `⏰ Contract expiring: ${event.title} (${event.daysUntilExpiry} days)`
  )
})

eventBus.on('risk.high_detected', async (event) => {
  console.log(
    `⚠️ High risk detected in contract ${event.contractId}: ${event.sectionName}`
  )
})

eventBus.on('task.completed', async (event) => {
  console.log(`✅ Task completed: ${event.taskId}`)
})
