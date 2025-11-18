import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding database...')

  // Clean existing data
  await prisma.clauseSummary.deleteMany()
  await prisma.task.deleteMany()
  await prisma.contract.deleteMany()
  await prisma.counterparty.deleteMany()

  // Create counterparties
  const aws = await prisma.counterparty.create({
    data: {
      name: 'Amazon Web Services, Inc.',
      email: 'support@aws.amazon.com',
      address: '410 Terry Avenue North, Seattle, WA 98109',
      notes: 'クラウドインフラプロバイダー',
    },
  })

  const acmeCorp = await prisma.counterparty.create({
    data: {
      name: '株式会社 ACME',
      email: 'contact@acme.co.jp',
      phone: '03-1234-5678',
      address: '東京都渋谷区渋谷1-1-1',
    },
  })

  const freelancer = await prisma.counterparty.create({
    data: {
      name: '山田太郎（個人事業主）',
      email: 'yamada@example.com',
      phone: '090-1234-5678',
    },
  })

  // Create contracts
  const awsContract = await prisma.contract.create({
    data: {
      title: 'AWS利用契約',
      counterpartyId: aws.id,
      type: 'SUBSCRIPTION',
      effectiveDate: new Date('2024-01-01'),
      endDate: new Date('2025-01-01'),
      autoRenew: true,
      status: 'ACTIVE',
      storageKey: 'contracts/demo-aws-contract.pdf',
      originalName: 'aws-agreement.pdf',
      fileSize: 1024000,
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
      storageKey: 'contracts/demo-nda-acme.pdf',
      originalName: 'nda-acme.pdf',
      fileSize: 512000,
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
      storageKey: 'contracts/demo-consulting-yamada.pdf',
      originalName: 'consulting-yamada.pdf',
      fileSize: 768000,
    },
  })

  // Create clause summaries
  await prisma.clauseSummary.createMany({
    data: [
      {
        contractId: awsContract.id,
        sectionName: '料金体系',
        summary:
          '使用量に応じた従量課金制。料金は毎月後払い。価格は予告なく変更される可能性がある。',
        riskLevel: 'MEDIUM',
        notes: '価格変更のリスクあり。定期的に料金確認が必要。',
      },
      {
        contractId: awsContract.id,
        sectionName: 'サービスレベル',
        summary:
          'SLA 99.99%。SLA未達の場合はサービスクレジットで補償。金銭的補償はなし。',
        riskLevel: 'LOW',
      },
      {
        contractId: awsContract.id,
        sectionName: '解約条件',
        summary:
          '30日前までの通知で解約可能。未使用分の返金はなし。',
        riskLevel: 'LOW',
      },
      {
        contractId: ndaContract.id,
        sectionName: '秘密情報の範囲',
        summary:
          '書面または口頭で開示される全ての情報。「Confidential」と明示されたもの。',
        riskLevel: 'MEDIUM',
        notes: '範囲が広い。情報管理体制の確認が必要。',
      },
      {
        contractId: ndaContract.id,
        sectionName: '損害賠償',
        summary:
          '契約違反の場合、直接損害に加えて間接損害も請求される可能性あり。上限設定なし。',
        riskLevel: 'HIGH',
        notes: '損害賠償額に上限がない。非常に重要な注意事項。',
      },
      {
        contractId: consultingContract.id,
        sectionName: '報酬',
        summary: '月額50万円。月末締め翌月末払い。交通費等は実費精算。',
        riskLevel: 'LOW',
      },
      {
        contractId: consultingContract.id,
        sectionName: '成果物の権利',
        summary:
          '業務で作成した成果物の著作権は全て委託者に帰属。受託者は著作者人格権を行使しない。',
        riskLevel: 'MEDIUM',
        notes: '成果物の権利が全て移転。再利用制限に注意。',
      },
    ],
  })

  // Create tasks
  await prisma.task.createMany({
    data: [
      {
        contractId: awsContract.id,
        title: 'AWS料金の確認',
        description: '今月の請求額を確認し、予算内に収まっているか確認する',
        dueDate: new Date('2024-12-25'),
        status: 'PENDING',
        priority: 'MEDIUM',
      },
      {
        contractId: awsContract.id,
        title: '更新検討',
        description:
          '契約更新の1ヶ月前。継続するか他社サービスに移行するか検討。',
        dueDate: new Date('2024-12-01'),
        status: 'PENDING',
        priority: 'HIGH',
      },
      {
        contractId: ndaContract.id,
        title: '情報管理体制の確認',
        description: 'ACME社との情報共有ルールを社内で周知する',
        dueDate: new Date('2024-11-30'),
        status: 'IN_PROGRESS',
        priority: 'HIGH',
      },
      {
        contractId: consultingContract.id,
        title: '成果物の確認',
        description: '今月分の成果物を確認し、検収する',
        dueDate: new Date('2024-09-30'),
        status: 'PENDING',
        priority: 'HIGH',
      },
      {
        title: '新規契約書テンプレート作成',
        description: '業務委託契約の標準テンプレートを弁護士に相談して作成',
        dueDate: new Date('2024-12-15'),
        status: 'PENDING',
        priority: 'MEDIUM',
      },
    ],
  })

  console.log('✅ Seed completed successfully')
  console.log(`   - Created ${3} counterparties`)
  console.log(`   - Created ${3} contracts`)
  console.log(`   - Created ${7} clause summaries`)
  console.log(`   - Created ${5} tasks`)
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
