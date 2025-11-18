# Architecture Documentation

## System Overview

Legal Ops Risk Hub is a contract lifecycle management platform built with a modern, scalable architecture that emphasizes:

- **Extensibility**: Plugin-based adapters for notifications, storage, and AI
- **Observability**: Structured logging, metrics collection, and audit trails
- **Event-Driven**: Domain events for cross-cutting concerns
- **Type Safety**: End-to-end TypeScript with strong validation

## Architecture Layers

```
┌─────────────────────────────────────────────────────────────┐
│                     Presentation Layer                       │
│  Next.js App Router │ React Components │ Tailwind CSS       │
└───────────────────────────┬─────────────────────────────────┘
                            │
┌───────────────────────────┴─────────────────────────────────┐
│                       API Layer                              │
│  Next.js API Routes │ Validation (Zod) │ Error Handling    │
└───────────────────────────┬─────────────────────────────────┘
                            │
┌───────────────────────────┴─────────────────────────────────┐
│                    Application Layer                         │
│  Domain Logic │ Event Handlers │ Business Rules             │
└───────────────────────────┬─────────────────────────────────┘
                            │
┌───────────────────────────┴─────────────────────────────────┐
│                   Infrastructure Layer                       │
│  Adapters │ Storage │ AI │ Notifications │ Metrics         │
└───────────────────────────┬─────────────────────────────────┘
                            │
┌───────────────────────────┴─────────────────────────────────┐
│                      Data Layer                              │
│  Prisma ORM │ PostgreSQL │ S3/R2 Storage                   │
└─────────────────────────────────────────────────────────────┘
```

## Core Components

### 1. Domain Model

**Primary Entities:**
- **Contract**: Core entity representing a legal agreement
- **Counterparty**: Business partner or individual
- **ClauseSummary**: AI-extracted contract clauses
- **Task**: Action items related to contracts

**Supporting Entities:**
- **ContractVersion**: Version history tracking
- **ContractTemplate**: Reusable contract templates
- **Tag**: Flexible categorization system
- **ContractRelationship**: Links between related contracts
- **Notification**: Scheduled alerts and reminders
- **AuditLog**: Complete change history

### 2. Adapter System

The adapter pattern allows pluggable implementations for external services:

```typescript
// Notification Adapter
interface INotificationAdapter {
  send(payload: NotificationPayload): Promise<NotificationResult>
  isConfigured(): boolean
  getName(): string
}

// Implementations: Email, Webhook, Console, (Slack, SMS, etc.)
```

```typescript
// Storage Adapter
interface IStorageAdapter {
  upload(buffer: Buffer, key: string): Promise<StorageUploadResult>
  download(key: string): Promise<Buffer>
  getSignedUrl(key: string): Promise<string>
}

// Implementations: S3, R2, MinIO, Local filesystem
```

```typescript
// AI Adapter
interface IAIAdapter {
  analyzeContract(text: string): Promise<ClauseAnalysisResult[]>
  generateSummary(text: string): Promise<string>
  compareContracts(text1: string, text2: string): Promise<ComparisonResult>
}

// Implementations: OpenAI, Anthropic, Mock
```

### 3. Event System

Domain events enable decoupled, event-driven architecture:

```typescript
type DomainEvent =
  | ContractCreatedEvent
  | ContractUpdatedEvent
  | ContractExpiringEvent
  | ClauseAnalyzedEvent
  | HighRiskDetectedEvent
  | TaskCreatedEvent
  | TaskCompletedEvent
  | NotificationScheduledEvent
```

**Event Flow:**
1. Action occurs (e.g., contract created)
2. Event is emitted to EventBus
3. Registered handlers execute (logging, notifications, metrics)
4. Cross-cutting concerns handled automatically

### 4. Observability

**Structured Logging:**
```typescript
logger.info('Contract created', { contractId, userId, correlationId })
logger.error('Analysis failed', error)
```

**Metrics Collection:**
```typescript
metrics.incrementCounter('contracts.created', 1, { type: 'NDA' })
metrics.recordHistogram('api.duration_ms', 145, { method: 'POST' })
```

**Audit Trail:**
- Every entity change is logged to AuditLog
- Includes before/after snapshots, user, timestamp, IP
- Queryable for compliance and debugging

## Data Flow Examples

### Contract Upload Flow

```
1. User uploads PDF → /api/contracts/upload
2. Validation (Zod schema)
3. Upload to S3 via StorageAdapter
4. Extract text with pdf-parse
5. Save Contract to database
6. Emit ContractCreatedEvent
7. Background: AI analysis via AIAdapter
8. Save ClauseSummaries
9. Emit ClauseAnalyzedEvent
10. If high risk detected → Emit HighRiskDetectedEvent
11. Schedule notifications
12. Record metrics
13. Create audit log entry
```

### Notification Flow

```
1. Cron job checks Notification.scheduledFor
2. For due notifications:
   - Fetch notification details
   - Get appropriate NotificationAdapter
   - Send via adapter
   - Update status to SENT
   - Record metrics
   - Create audit log entry
```

### Contract Version Flow

```
1. User uploads new version → /api/contracts/[id]/versions
2. Save new ContractVersion
3. Increment version number
4. Upload new PDF to S3
5. Emit ContractUpdatedEvent
6. Create audit log entry
7. Optional: Compare with previous version
```

## Extension Points

### Adding a New Notification Channel

```typescript
// 1. Implement the interface
class SlackNotificationAdapter implements INotificationAdapter {
  getName() { return 'slack' }
  isConfigured() { return !!this.webhookUrl }
  async send(payload) {
    // Slack-specific implementation
  }
}

// 2. Register the adapter
notificationService.registerAdapter(new SlackNotificationAdapter(config))

// 3. Use it
await notificationService.send('slack', payload)
```

### Adding a New Event Handler

```typescript
// Subscribe to any domain event
eventBus.on('contract.created', async (event) => {
  // Your custom logic
  await sendSlackNotification(event.contractId)
  await updateDashboard(event)
})
```

### Adding a New Storage Provider

```typescript
class AzureBlobStorageAdapter implements IStorageAdapter {
  // Implement all interface methods
}

// Swap implementations easily
const storage = new AzureBlobStorageAdapter(config)
```

## API Design Patterns

### Consistent Error Responses

```json
{
  "error": {
    "message": "Validation failed",
    "code": "VALIDATION_ERROR",
    "details": [
      { "path": "title", "message": "Title is required" }
    ]
  }
}
```

### Pagination (Future)

```typescript
GET /api/contracts?page=1&limit=20&sort=-createdAt
```

### Filtering

```typescript
GET /api/contracts?status=ACTIVE&type=NDA&tags=high-value
```

### Versioning

API versioning via header or path:
```typescript
GET /api/v2/contracts
// or
Headers: { 'API-Version': '2' }
```

## Security Considerations

### Current State (Phase 3)
- Input validation with Zod
- SQL injection prevention via Prisma
- File upload size limits
- Type safety end-to-end

### Future Enhancements (Phase 4+)
- Authentication (NextAuth.js)
- Authorization (RBAC)
- Rate limiting
- API key management
- Encryption at rest
- HTTPS enforcement

## Performance Considerations

### Current Optimizations
- Database indexes on common query fields
- Standalone Next.js builds
- Docker multi-stage builds
- Efficient Prisma queries with includes

### Future Optimizations
- Query result caching (Redis)
- CDN for static assets
- Background job processing (Bull, BullMQ)
- Database connection pooling
- Full-text search (Elasticsearch)

## Testing Strategy

### Unit Tests
- Domain logic
- Validation schemas
- Error handlers
- Utility functions

### Integration Tests
- API endpoints
- Database operations
- Storage operations

### End-to-End Tests
- Full user flows
- Critical business processes

## Deployment Architecture

### Development
```
Docker Compose:
- App (Next.js)
- PostgreSQL
- MinIO (S3-compatible)
```

### Production (Recommended)
```
- App: Vercel / AWS ECS / Kubernetes
- Database: AWS RDS / Supabase / Neon
- Storage: AWS S3 / Cloudflare R2
- Monitoring: DataDog / New Relic
- Logging: CloudWatch / Logtail
```

## Scalability Path

### Horizontal Scaling
- Stateless Next.js instances
- Load balancer (ALB, nginx)
- Shared PostgreSQL
- Shared S3 storage

### Vertical Scaling
- Increase database resources
- Read replicas for queries
- Separate compute for AI analysis

### Microservices (Phase 5+)
- Extract AI analysis to separate service
- Notification service
- Report generation service
- Search service

## Monitoring & Observability

### Key Metrics to Track
- API response times (p50, p95, p99)
- Error rates by endpoint
- Contract upload success rate
- AI analysis duration
- Notification delivery rate
- Database query performance

### Alerts to Configure
- Error rate > 5%
- API p95 > 2 seconds
- Database connection pool exhaustion
- Storage quota warnings
- Failed notification deliveries

## Conclusion

The architecture is designed for:
- **Rapid iteration**: Easy to add features
- **Reliability**: Comprehensive error handling and logging
- **Observability**: Metrics and logs for debugging
- **Extensibility**: Plugin-based adapters
- **Maintainability**: Clean separation of concerns

As the platform grows, the architecture supports evolution into microservices, advanced caching, and horizontal scaling without major refactoring.
