/**
 * Metrics Collection Utility
 *
 * Provides simple metrics collection (counters, gauges, histograms)
 * Can be extended to send to monitoring services (Prometheus, DataDog, etc.)
 */

interface MetricLabels {
  [key: string]: string | number
}

interface Counter {
  name: string
  value: number
  labels?: MetricLabels
}

interface Gauge {
  name: string
  value: number
  labels?: MetricLabels
}

interface Histogram {
  name: string
  values: number[]
  labels?: MetricLabels
}

class MetricsCollector {
  private counters: Map<string, Counter> = new Map()
  private gauges: Map<string, Gauge> = new Map()
  private histograms: Map<string, Histogram> = new Map()

  /**
   * Increment a counter
   */
  incrementCounter(name: string, value: number = 1, labels?: MetricLabels) {
    const key = this.getKey(name, labels)
    const existing = this.counters.get(key)

    if (existing) {
      existing.value += value
    } else {
      this.counters.set(key, { name, value, labels })
    }

    this.logMetric('counter', name, value, labels)
  }

  /**
   * Set a gauge value
   */
  setGauge(name: string, value: number, labels?: MetricLabels) {
    const key = this.getKey(name, labels)
    this.gauges.set(key, { name, value, labels })
    this.logMetric('gauge', name, value, labels)
  }

  /**
   * Record a histogram value
   */
  recordHistogram(name: string, value: number, labels?: MetricLabels) {
    const key = this.getKey(name, labels)
    const existing = this.histograms.get(key)

    if (existing) {
      existing.values.push(value)
    } else {
      this.histograms.set(key, { name, values: [value], labels })
    }

    this.logMetric('histogram', name, value, labels)
  }

  /**
   * Get counter value
   */
  getCounter(name: string, labels?: MetricLabels): number {
    const key = this.getKey(name, labels)
    return this.counters.get(key)?.value || 0
  }

  /**
   * Get gauge value
   */
  getGauge(name: string, labels?: MetricLabels): number | undefined {
    const key = this.getKey(name, labels)
    return this.gauges.get(key)?.value
  }

  /**
   * Get histogram statistics
   */
  getHistogramStats(
    name: string,
    labels?: MetricLabels
  ):
    | {
        count: number
        sum: number
        avg: number
        min: number
        max: number
        p50: number
        p95: number
        p99: number
      }
    | undefined {
    const key = this.getKey(name, labels)
    const histogram = this.histograms.get(key)

    if (!histogram || histogram.values.length === 0) {
      return undefined
    }

    const values = histogram.values.sort((a, b) => a - b)
    const count = values.length
    const sum = values.reduce((a, b) => a + b, 0)
    const avg = sum / count

    return {
      count,
      sum,
      avg,
      min: values[0],
      max: values[count - 1],
      p50: values[Math.floor(count * 0.5)],
      p95: values[Math.floor(count * 0.95)],
      p99: values[Math.floor(count * 0.99)],
    }
  }

  /**
   * Reset all metrics
   */
  reset() {
    this.counters.clear()
    this.gauges.clear()
    this.histograms.clear()
  }

  /**
   * Get all metrics as JSON
   */
  toJSON() {
    return {
      counters: Array.from(this.counters.values()),
      gauges: Array.from(this.gauges.values()),
      histograms: Array.from(this.histograms.entries()).map(([key, hist]) => ({
        name: hist.name,
        labels: hist.labels,
        stats: this.getHistogramStats(hist.name, hist.labels),
      })),
    }
  }

  private getKey(name: string, labels?: MetricLabels): string {
    if (!labels) return name
    const labelStr = Object.entries(labels)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([k, v]) => `${k}=${v}`)
      .join(',')
    return `${name}{${labelStr}}`
  }

  private logMetric(
    type: string,
    name: string,
    value: number,
    labels?: MetricLabels
  ) {
    if (process.env.LOG_METRICS === 'true') {
      const labelStr = labels ? ` ${JSON.stringify(labels)}` : ''
      console.log(`📊 [Metric] ${type} ${name}${labelStr} = ${value}`)
    }
  }
}

// Global metrics instance
export const metrics = new MetricsCollector()

// Common metric names (constants for type safety)
export const METRICS = {
  // Contract metrics
  CONTRACTS_CREATED: 'contracts.created',
  CONTRACTS_UPDATED: 'contracts.updated',
  CONTRACTS_DELETED: 'contracts.deleted',
  CONTRACTS_UPLOADED: 'contracts.uploaded',
  CONTRACT_UPLOAD_SIZE: 'contracts.upload_size_bytes',
  CONTRACT_ANALYSIS_DURATION: 'contracts.analysis_duration_ms',

  // Task metrics
  TASKS_CREATED: 'tasks.created',
  TASKS_COMPLETED: 'tasks.completed',
  TASKS_OVERDUE: 'tasks.overdue',

  // Notification metrics
  NOTIFICATIONS_SENT: 'notifications.sent',
  NOTIFICATIONS_FAILED: 'notifications.failed',

  // API metrics
  API_REQUESTS: 'api.requests',
  API_ERRORS: 'api.errors',
  API_DURATION: 'api.duration_ms',

  // Storage metrics
  STORAGE_UPLOADS: 'storage.uploads',
  STORAGE_DOWNLOADS: 'storage.downloads',
  STORAGE_ERRORS: 'storage.errors',
}

// Helper functions for common patterns

export function trackAPIRequest(
  method: string,
  path: string,
  statusCode: number,
  durationMs: number
) {
  metrics.incrementCounter(METRICS.API_REQUESTS, 1, {
    method,
    path,
    status: statusCode,
  })

  metrics.recordHistogram(METRICS.API_DURATION, durationMs, {
    method,
    path,
  })

  if (statusCode >= 400) {
    metrics.incrementCounter(METRICS.API_ERRORS, 1, {
      method,
      path,
      status: statusCode,
    })
  }
}

export function trackContractAnalysis(contractId: string, durationMs: number) {
  metrics.recordHistogram(METRICS.CONTRACT_ANALYSIS_DURATION, durationMs)
}

export function trackNotification(channel: string, success: boolean) {
  if (success) {
    metrics.incrementCounter(METRICS.NOTIFICATIONS_SENT, 1, { channel })
  } else {
    metrics.incrementCounter(METRICS.NOTIFICATIONS_FAILED, 1, { channel })
  }
}
