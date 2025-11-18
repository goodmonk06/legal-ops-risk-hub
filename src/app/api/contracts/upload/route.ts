import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { uploadFileToS3, generateStorageKey } from '@/lib/s3'
import { extractTextFromPDF, cleanPDFText } from '@/lib/pdf'
import { analyzeContractWithAI } from '@/lib/openai'

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get('file') as File
    const title = formData.get('title') as string
    const counterpartyId = formData.get('counterpartyId') as string
    const type = formData.get('type') as string
    const effectiveDate = formData.get('effectiveDate') as string
    const endDate = formData.get('endDate') as string | null
    const autoRenew = formData.get('autoRenew') === 'true'

    if (!file || !title || !counterpartyId || !type || !effectiveDate) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Convert file to buffer
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    // 1. Upload to S3
    const storageKey = generateStorageKey(file.name)
    await uploadFileToS3(buffer, storageKey, file.type)

    // 2. Extract text from PDF
    let extractedText = ''
    try {
      extractedText = await extractTextFromPDF(buffer)
      extractedText = cleanPDFText(extractedText)
    } catch (error) {
      console.error('PDF extraction failed:', error)
      // Continue even if PDF extraction fails
    }

    // 3. Create contract record
    const contract = await prisma.contract.create({
      data: {
        title,
        counterpartyId,
        type: type as any,
        effectiveDate: new Date(effectiveDate),
        endDate: endDate ? new Date(endDate) : null,
        autoRenew,
        storageKey,
        originalName: file.name,
        fileSize: buffer.length,
        status: 'ACTIVE',
      },
    })

    // 4. Analyze contract with AI (async, don't wait)
    if (extractedText) {
      analyzeContractWithAI(extractedText, title)
        .then(async (summaries) => {
          // Save clause summaries
          await prisma.clauseSummary.createMany({
            data: summaries.map((summary) => ({
              contractId: contract.id,
              ...summary,
            })),
          })
        })
        .catch((error) => {
          console.error('AI analysis failed:', error)
        })
    }

    return NextResponse.json(contract)
  } catch (error) {
    console.error('Error uploading contract:', error)
    return NextResponse.json(
      { error: 'Failed to upload contract' },
      { status: 500 }
    )
  }
}
