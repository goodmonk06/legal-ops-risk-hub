/**
 * Structured Logging Utility
 *
 * Provides contextual logging with correlation IDs
 */

export type LogLevel = 'debug' | 'info' | 'warn' | 'error'

export interface LogContext {
  correlationId?: string
  userId?: string
  contractId?: string
  requestId?: string
  [key: string]: any
}

export interface LogEntry {
  level: LogLevel
  message: string
  timestamp: string
  context?: LogContext
  error?: {
    message: string
    stack?: string
    code?: string
  }
}

class Logger {
  private context: LogContext = {}
  private minLevel: LogLevel = 'info'

  private levels: Record<LogLevel, number> = {
    debug: 0,
    info: 1,
    warn: 2,
    error: 3,
  }

  /**
   * Set minimum log level
   */
  setLevel(level: LogLevel) {
    this.minLevel = level
  }

  /**
   * Set global context (e.g., correlationId)
   */
  setContext(context: LogContext) {
    this.context = { ...this.context, ...context }
  }

  /**
   * Clear global context
   */
  clearContext() {
    this.context = {}
  }

  /**
   * Create a child logger with additional context
   */
  child(context: LogContext): Logger {
    const child = new Logger()
    child.context = { ...this.context, ...context }
    child.minLevel = this.minLevel
    return child
  }

  private shouldLog(level: LogLevel): boolean {
    return this.levels[level] >= this.levels[this.minLevel]
  }

  private log(level: LogLevel, message: string, meta?: any) {
    if (!this.shouldLog(level)) {
      return
    }

    const entry: LogEntry = {
      level,
      message,
      timestamp: new Date().toISOString(),
      context: { ...this.context },
    }

    if (meta instanceof Error) {
      entry.error = {
        message: meta.message,
        stack: meta.stack,
        code: (meta as any).code,
      }
    } else if (meta) {
      entry.context = { ...entry.context, ...meta }
    }

    // In production, send to logging service
    // For now, console output with color
    const colors = {
      debug: '\x1b[36m', // Cyan
      info: '\x1b[32m', // Green
      warn: '\x1b[33m', // Yellow
      error: '\x1b[31m', // Red
    }

    const reset = '\x1b[0m'
    const color = colors[level]

    if (process.env.NODE_ENV === 'production') {
      // JSON logs for production
      console.log(JSON.stringify(entry))
    } else {
      // Pretty logs for development
      const contextStr = Object.keys(entry.context || {}).length
        ? ` ${JSON.stringify(entry.context)}`
        : ''
      console.log(
        `${color}[${level.toUpperCase()}]${reset} ${entry.timestamp} ${message}${contextStr}`
      )
      if (entry.error) {
        console.error(entry.error.stack)
      }
    }
  }

  debug(message: string, meta?: any) {
    this.log('debug', message, meta)
  }

  info(message: string, meta?: any) {
    this.log('info', message, meta)
  }

  warn(message: string, meta?: any) {
    this.log('warn', message, meta)
  }

  error(message: string, error?: Error | any) {
    this.log('error', message, error)
  }
}

// Global logger instance
export const logger = new Logger()

// Set level from environment
if (process.env.LOG_LEVEL) {
  logger.setLevel(process.env.LOG_LEVEL as LogLevel)
}

// Helper to generate correlation IDs
export function generateCorrelationId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
}
