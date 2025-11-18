import { PrismaClient, ContractType, Priority, RiskLevel } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding database with Phase 3 enhanced data...')

  // Clean existing data
  await prisma.auditLog.deleteMany()
  await prisma.notification.deleteMany()
  await prisma.contractRelationship.deleteMany()
  await prisma.contractTag.deleteMany()
  await prisma.taskTag.deleteMany()
  await prisma.tag.deleteMany()
  await prisma.contractVersion.deleteMany()
  await prisma.contractTemplate.deleteMany()
  await prisma.clauseSummary.deleteMany()
  await prisma.task.deleteMany()
  await prisma.contract.deleteMany()
  await prisma.counterparty.deleteMany()

  // Create Tags
  const tags = await Promise.all([
    prisma.tag.create({
      data: { name: 'high-value', color: '#ef4444', description: '高額契約' },
    }),
    prisma.tag.create({
      data: { name: 'recurring', color: '#3b82f6', description: '継続課金' },
    }),
    prisma.tag.create({
      data: { name: 'critical', color: '#dc2626', description: '重要契約' },
    }),
    prisma.tag.create({
      data: { name: 'review-needed', color: '#f59e0b', description: '要確認' },
    }),
    prisma.tag.create({
      data: { name: 'legal-approved', color: '#10b981', description: '法務承認済み' },
    }),
  ])

  // Create Contract Templates
  const templates = await Promise.all([
    prisma.contractTemplate.create({
      data: {
        name: 'NDA標準テンプレート',
        description: '一般的な秘密保持契約のテンプレート',
        type: 'NDA' as ContractType,
        defaultDuration: 365 * 3,
        defaultAutoRenew: false,
        templateFields: {
          disclosurePurpose: { type: 'text', required: true },
          confidentialityPeriod: { type: 'number', default: 36 },
          damages: { type: 'text', required: false },
        },
        clauseTemplates: {
          definition: '本契約において「秘密情報」とは...',
          obligation: '受領者は秘密情報を厳重に管理し...',
          duration: '本契約の有効期間は締結日より3年間とする',
        },
        usageCount: 12,
      },
    }),
    prisma.contractTemplate.create({
      data: {
        name: '業務委託契約テンプレート',
        description: 'フリーランス・個人事業主向け業務委託契約',
        type: 'CONSULTING' as ContractType,
        defaultDuration: 180,
        defaultAutoRenew: true,
        templateFields: {
          scope: { type: 'text', required: true },
          compensation: { type: 'number', required: true },
          paymentTerms: { type: 'select', options: ['monthly', 'milestone'] },
          intellectualProperty: { type: 'select', required: true },
        },
        usageCount: 8,
      },
    }),
    prisma.contractTemplate.create({
      data: {
        name: 'SaaSサブスクリプションテンプレート',
        description: 'ソフトウェアサービス契約用テンプレート',
        type: 'SUBSCRIPTION' as ContractType,
        defaultDuration: 365,
        defaultAutoRenew: true,
        templateFields: {
          serviceTier: { type: 'select', options: ['basic', 'pro', 'enterprise'] },
          monthlyFee: { type: 'number', required: true },
          userLimit: { type: 'number' },
        },
        usageCount: 25,
      },
    }),
  ])

  // Create Counterparties
  const aws = await prisma.counterparty.create({
    data: {
      name: 'Amazon Web Services, Inc.',
      email: 'support@aws.amazon.com',
      website: 'https://aws.amazon.com',
      address: '410 Terry Avenue North, Seattle, WA 98109',
      taxId: '91-1646860',
      notes: 'クラウドインフラプロバイダー',
      metadata: { industry: 'Cloud Computing', region: 'US' },
    },
  })

  const acmeCorp = await prisma.counterparty.create({
    data: {
      name: '株式会社 ACME',
      email: 'contact@acme.co.jp',
      phone: '03-1234-5678',
      website: 'https://acme.co.jp',
      address: '東京都渋谷区渋谷1-1-1',
      taxId: '1234567890',
      metadata: { industry: 'Technology', employees: 500 },
    },
  })

  const freelancer = await prisma.counterparty.create({
    data: {
      name: '山田太郎（個人事業主）',
      email: 'yamada@example.com',
      phone: '090-1234-5678',
      metadata: { specialization: 'Web Development' },
    },
  })

  const softwareCo = await prisma.counterparty.create({
    data: {
      name: 'TechSolutions Inc.',
      email: 'sales@techsolutions.com',
      website: 'https://techsolutions.com',
      phone: '03-9876-5432',
      address: '東京都港区六本木3-2-1',
      metadata: { industry: 'Software', founded: 2015 },
    },
  })

  const consultingFirm = await prisma.counterparty.create({
    data: {
      name: 'Legal Advisors LLC',
      email: 'info@legaladvisors.com',
      website: 'https://legaladvisors.com',
      phone: '03-5555-1234',
      address: '東京都千代田区丸の内1-1-1',
      taxId: '9876543210',
      metadata: { industry: 'Legal Services', partners: 15 },
    },
  })

  // Create Contracts
  const awsContract = await prisma.contract.create({
    data: {
      title: 'AWS利用契約',
      counterpartyId: aws.id,
      type: 'SUBSCRIPTION',
      effectiveDate: new Date('2024-01-01'),
      endDate: new Date('2025-01-01'),
      autoRenew: true,
      renewalNoticeDays: 30,
      status: 'ACTIVE',
      value: 120000,
      currency: 'USD',
      department: 'Engineering',
      owner: 'tech-team@company.com',
      storageKey: 'contracts/demo-aws-contract.pdf',
      originalName: 'aws-agreement.pdf',
      fileSize: 1024000,
      metadata: {
        serviceLevel: '99.99%',
        supportTier: 'Business',
        region: 'ap-northeast-1',
      },
    },
  })

  const ndaContract = await prisma.contract.create({
    data: {
      title: 'ACME社との秘密保持契約',
      counterpartyId: acmeCorp.id,
      type: 'NDA',
      effectiveDate: new Date('2024-03-15'),
      endDate: new Date('2027-03-15'),
      autoRenew: false,
      status: 'ACTIVE',
      department: 'Legal',
      owner: 'legal@company.com',
      storageKey: 'contracts/demo-nda-acme.pdf',
      originalName: 'nda-acme.pdf',
      fileSize: 512000,
      metadata: {
        purpose: 'Product collaboration',
        signingLocation: 'Tokyo',
      },
    },
  })

  const consultingContract = await prisma.contract.create({
    data: {
      title: '山田氏との業務委託契約',
      counterpartyId: freelancer.id,
      type: 'CONSULTING',
      effectiveDate: new Date('2024-04-01'),
      endDate: new Date('2024-09-30'),
      autoRenew: false,
      status: 'ACTIVE',
      value: 3000000,
      currency: 'JPY',
      department: 'Engineering',
      owner: 'hiring@company.com',
      storageKey: 'contracts/demo-consulting-yamada.pdf',
      originalName: 'consulting-yamada.pdf',
      fileSize: 768000,
      metadata: {
        role: 'Senior Developer',
        workLocation: 'Remote',
      },
    },
  })

  const saasContract = await prisma.contract.create({
    data: {
      title: 'TechSolutions SaaS契約',
      counterpartyId: softwareCo.id,
      type: 'SUBSCRIPTION',
      effectiveDate: new Date('2024-02-01'),
      endDate: new Date('2025-02-01'),
      autoRenew: true,
      renewalNoticeDays: 60,
      status: 'ACTIVE',
      value: 600000,
      currency: 'JPY',
      department: 'Sales',
      owner: 'sales@company.com',
      storageKey: 'contracts/demo-saas-techsolutions.pdf',
      originalName: 'saas-techsolutions.pdf',
      fileSize: 445000,
    },
  })

  const legalServicesContract = await prisma.contract.create({
    data: {
      title: 'Legal Advisorsリテイナー契約',
      counterpartyId: consultingFirm.id,
      type: 'CONSULTING',
      effectiveDate: new Date('2024-01-01'),
      endDate: new Date('2024-12-31'),
      autoRenew: true,
      status: 'ACTIVE',
      value: 2400000,
      currency: 'JPY',
      department: 'Legal',
      owner: 'legal@company.com',
      storageKey: 'contracts/demo-legal-retainer.pdf',
      originalName: 'legal-retainer.pdf',
      fileSize: 890000,
      metadata: {
        hoursPerMonth: 20,
        responseTime: '24 hours',
      },
    },
  })

  // Create Contract Versions
  await prisma.contractVersion.createMany({
    data: [
      {
        contractId: awsContract.id,
        versionNumber: 1,
        storageKey: 'contracts/versions/aws-v1.pdf',
        originalName: 'aws-agreement-v1.pdf',
        fileSize: 1020000,
        changes: '初版',
        createdBy: 'admin@company.com',
      },
      {
        contractId: ndaContract.id,
        versionNumber: 1,
        storageKey: 'contracts/versions/nda-acme-v1.pdf',
        originalName: 'nda-acme-v1.pdf',
        fileSize: 510000,
        changes: '初版',
        createdBy: 'legal@company.com',
      },
      {
        contractId: ndaContract.id,
        versionNumber: 2,
        storageKey: 'contracts/versions/nda-acme-v2.pdf',
        originalName: 'nda-acme-v2.pdf',
        fileSize: 512000,
        changes: '損害賠償条項の上限を追加',
        createdBy: 'legal@company.com',
      },
    ],
  })

  // Create Contract Relationships
  await prisma.contractRelationship.createMany({
    data: [
      {
        parentId: ndaContract.id,
        childId: saasContract.id,
        relationshipType: 'RELATED',
        notes: 'NDA締結後にSaaS契約を締結',
      },
    ],
  })

  // Tag contracts
  await prisma.contractTag.createMany({
    data: [
      { contractId: awsContract.id, tagId: tags[0].id }, // high-value
      { contractId: awsContract.id, tagId: tags[1].id }, // recurring
      { contractId: awsContract.id, tagId: tags[2].id }, // critical
      { contractId: ndaContract.id, tagId: tags[3].id }, // review-needed
      { contractId: consultingContract.id, tagId: tags[0].id }, // high-value
      { contractId: saasContract.id, tagId: tags[1].id }, // recurring
      { contractId: legalServicesContract.id, tagId: tags[2].id }, // critical
      { contractId: legalServicesContract.id, tagId: tags[4].id }, // legal-approved
    ],
  })

  // Create Clause Summaries
  await prisma.clauseSummary.createMany({
    data: [
      {
        contractId: awsContract.id,
        sectionName: '料金体系',
        summary:
          '使用量に応じた従量課金制。料金は毎月後払い。価格は予告なく変更される可能性がある。',
        riskLevel: 'MEDIUM',
        notes: '価格変更のリスクあり。定期的に料金確認が必要。',
        confidence: 0.92,
        reviewed: true,
        reviewedBy: 'finance@company.com',
        reviewedAt: new Date('2024-01-15'),
      },
      {
        contractId: awsContract.id,
        sectionName: 'サービスレベル',
        summary:
          'SLA 99.99%。SLA未達の場合はサービスクレジットで補償。金銭的補償はなし。',
        riskLevel: 'LOW',
        confidence: 0.95,
        reviewed: true,
        reviewedBy: 'tech@company.com',
        reviewedAt: new Date('2024-01-15'),
      },
      {
        contractId: awsContract.id,
        sectionName: '解約条件',
        summary: '30日前までの通知で解約可能。未使用分の返金はなし。',
        riskLevel: 'LOW',
        confidence: 0.88,
      },
      {
        contractId: ndaContract.id,
        sectionName: '秘密情報の範囲',
        summary:
          '書面または口頭で開示される全ての情報。「Confidential」と明示されたもの。',
        riskLevel: 'MEDIUM',
        notes: '範囲が広い。情報管理体制の確認が必要。',
        confidence: 0.85,
      },
      {
        contractId: ndaContract.id,
        sectionName: '損害賠償',
        summary:
          '契約違反の場合、直接損害に加えて間接損害も請求される可能性あり。上限1000万円。',
        riskLevel: 'HIGH',
        notes: '間接損害の範囲が広い。慎重な情報管理が必要。',
        confidence: 0.91,
        reviewed: true,
        reviewedBy: 'legal@company.com',
        reviewedAt: new Date('2024-03-20'),
      },
      {
        contractId: consultingContract.id,
        sectionName: '報酬',
        summary: '月額50万円。月末締め翌月末払い。交通費等は実費精算。',
        riskLevel: 'LOW',
        confidence: 0.98,
      },
      {
        contractId: consultingContract.id,
        sectionName: '成果物の権利',
        summary:
          '業務で作成した成果物の著作権は全て委託者に帰属。受託者は著作者人格権を行使しない。',
        riskLevel: 'MEDIUM',
        notes: '成果物の権利が全て移転。再利用制限に注意。',
        confidence: 0.87,
      },
      {
        contractId: saasContract.id,
        sectionName: 'データ所有権',
        summary:
          '顧客データの所有権は顧客に帰属。サービス提供者は統計目的での利用のみ可能。',
        riskLevel: 'LOW',
        confidence: 0.93,
      },
      {
        contractId: saasContract.id,
        sectionName: '可用性',
        summary: 'SLA 99.9%。月次でのアップタイム保証。',
        riskLevel: 'MEDIUM',
        notes: '業務への影響を考慮し、バックアップ計画が必要。',
        confidence: 0.90,
      },
      {
        contractId: legalServicesContract.id,
        sectionName: '守秘義務',
        summary: '弁護士法に基づく守秘義務。相談内容の機密性は最高レベル。',
        riskLevel: 'LOW',
        confidence: 0.99,
      },
      {
        contractId: legalServicesContract.id,
        sectionName: '利益相反',
        summary: '相手方の代理人となる場合は事前通知が必要。',
        riskLevel: 'MEDIUM',
        notes: '案件ごとに利益相反チェックが必要。',
        confidence: 0.86,
      },
    ],
  })

  // Create Tasks
  const tasks = await prisma.task.createMany({
    data: [
      {
        contractId: awsContract.id,
        title: 'AWS料金の確認',
        description: '今月の請求額を確認し、予算内に収まっているか確認する',
        dueDate: new Date('2024-11-25'),
        status: 'PENDING',
        priority: 'MEDIUM',
        assignedTo: 'finance@company.com',
      },
      {
        contractId: awsContract.id,
        title: '更新検討',
        description:
          '契約更新の1ヶ月前。継続するか他社サービスに移行するか検討。',
        dueDate: new Date('2024-12-01'),
        status: 'PENDING',
        priority: 'HIGH',
        assignedTo: 'tech@company.com',
      },
      {
        contractId: ndaContract.id,
        title: '情報管理体制の確認',
        description: 'ACME社との情報共有ルールを社内で周知する',
        dueDate: new Date('2024-11-30'),
        status: 'IN_PROGRESS',
        priority: 'HIGH',
        assignedTo: 'legal@company.com',
      },
      {
        contractId: consultingContract.id,
        title: '成果物の確認',
        description: '今月分の成果物を確認し、検収する',
        dueDate: new Date('2024-09-30'),
        status: 'COMPLETED',
        priority: 'HIGH',
        assignedTo: 'tech@company.com',
        completedAt: new Date('2024-09-28'),
        completedBy: 'tech@company.com',
      },
      {
        title: '新規契約書テンプレート作成',
        description: '業務委託契約の標準テンプレートを弁護士に相談して作成',
        dueDate: new Date('2024-12-15'),
        status: 'PENDING',
        priority: 'MEDIUM',
        assignedTo: 'legal@company.com',
      },
      {
        contractId: saasContract.id,
        title: 'ユーザー数の確認',
        description: '契約上限のユーザー数を超えていないか確認',
        dueDate: new Date('2024-11-20'),
        status: 'PENDING',
        priority: 'MEDIUM',
        assignedTo: 'sales@company.com',
      },
      {
        contractId: legalServicesContract.id,
        title: '月次レポート確認',
        description: '今月の法務相談時間とトピックを確認',
        dueDate: new Date('2024-11-30'),
        status: 'PENDING',
        priority: 'LOW',
        assignedTo: 'legal@company.com',
      },
    ],
  })

  // Create Notifications
  await prisma.notification.createMany({
    data: [
      {
        contractId: awsContract.id,
        type: 'CONTRACT_EXPIRING',
        title: 'AWS契約の期限が近づいています',
        message: 'AWS利用契約が30日後に期限を迎えます。更新手続きを開始してください。',
        scheduledFor: new Date('2024-12-01'),
        status: 'PENDING',
        recipient: 'tech@company.com',
        channel: 'EMAIL',
      },
      {
        contractId: awsContract.id,
        type: 'RENEWAL_DUE',
        title: 'AWS契約の更新手続きが必要です',
        message: '自動更新設定により、AWS契約が更新されます。内容を確認してください。',
        scheduledFor: new Date('2024-12-15'),
        status: 'PENDING',
        recipient: 'tech@company.com',
        channel: 'EMAIL',
      },
      {
        contractId: ndaContract.id,
        type: 'HIGH_RISK_DETECTED',
        title: '高リスク条項が検出されました',
        message: 'ACME社とのNDAに高リスク条項（損害賠償）が含まれています。',
        scheduledFor: new Date('2024-03-16'),
        status: 'SENT',
        sentAt: new Date('2024-03-16T09:00:00Z'),
        recipient: 'legal@company.com',
        channel: 'EMAIL',
      },
      {
        type: 'TASK_DUE',
        title: 'タスク期限が近づいています',
        message: '「AWS料金の確認」タスクの期限が明日です。',
        scheduledFor: new Date('2024-11-24'),
        status: 'PENDING',
        recipient: 'finance@company.com',
        channel: 'EMAIL',
      },
    ],
  })

  // Create Audit Logs
  await prisma.auditLog.createMany({
    data: [
      {
        entityType: 'Contract',
        entityId: awsContract.id,
        contractId: awsContract.id,
        action: 'CREATE',
        changes: {
          title: 'AWS利用契約',
          status: 'ACTIVE',
        },
        userId: 'admin@company.com',
        ipAddress: '192.168.1.100',
        userAgent: 'Mozilla/5.0...',
      },
      {
        entityType: 'Contract',
        entityId: ndaContract.id,
        contractId: ndaContract.id,
        action: 'UPDATE',
        changes: {
          before: { status: 'DRAFT' },
          after: { status: 'ACTIVE' },
        },
        userId: 'legal@company.com',
        ipAddress: '192.168.1.105',
      },
      {
        entityType: 'Task',
        entityId: 'task-completed-id',
        contractId: consultingContract.id,
        action: 'UPDATE',
        changes: {
          before: { status: 'IN_PROGRESS' },
          after: { status: 'COMPLETED' },
        },
        userId: 'tech@company.com',
        ipAddress: '192.168.1.110',
      },
      {
        entityType: 'ClauseSummary',
        entityId: 'clause-reviewed-id',
        contractId: ndaContract.id,
        action: 'UPDATE',
        changes: {
          before: { reviewed: false },
          after: { reviewed: true, reviewedBy: 'legal@company.com' },
        },
        userId: 'legal@company.com',
        ipAddress: '192.168.1.105',
      },
    ],
  })

  // Get counts for summary
  const counts = {
    counterparties: await prisma.counterparty.count(),
    contracts: await prisma.contract.count(),
    versions: await prisma.contractVersion.count(),
    templates: await prisma.contractTemplate.count(),
    tags: await prisma.tag.count(),
    clauses: await prisma.clauseSummary.count(),
    tasks: await prisma.task.count(),
    notifications: await prisma.notification.count(),
    auditLogs: await prisma.auditLog.count(),
  }

  console.log('✅ Phase 3 seed completed successfully!')
  console.log(`   - Created ${counts.counterparties} counterparties`)
  console.log(`   - Created ${counts.contracts} contracts`)
  console.log(`   - Created ${counts.versions} contract versions`)
  console.log(`   - Created ${counts.templates} contract templates`)
  console.log(`   - Created ${counts.tags} tags`)
  console.log(`   - Created ${counts.clauses} clause summaries`)
  console.log(`   - Created ${counts.tasks} tasks`)
  console.log(`   - Created ${counts.notifications} notifications`)
  console.log(`   - Created ${counts.auditLogs} audit logs`)
  console.log('\n📊 Total entities: ' + Object.values(counts).reduce((a, b) => a + b, 0))
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
