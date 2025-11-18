import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { uploadFileToS3, generateStorageKey } from '@/lib/s3'
import { extractTextFromPDF, cleanPDFText } from '@/lib/pdf'
import { analyzeContractWithAI } from '@/lib/openai'
import { UploadContractSchema } from '@/lib/validations'
import { handleError, AppError } from '@/lib/errors'

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get('file') as File

    if (!file) {
      throw new AppError(400, 'ファイルは必須です', 'MISSING_FILE')
    }

    // Validate other fields
    const data = UploadContractSchema.parse({
      title: formData.get('title'),
      counterpartyId: formData.get('counterpartyId'),
      type: formData.get('type'),
      effectiveDate: formData.get('effectiveDate'),
      endDate: formData.get('endDate') || undefined,
      autoRenew: formData.get('autoRenew') === 'true',
    })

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
        title: data.title,
        counterpartyId: data.counterpartyId,
        type: data.type as any,
        effectiveDate: new Date(data.effectiveDate),
        endDate: data.endDate ? new Date(data.endDate) : null,
        autoRenew: data.autoRenew,
        storageKey,
        originalName: file.name,
        fileSize: buffer.length,
        status: 'ACTIVE',
      },
    })

    // 4. Analyze contract with AI (async, don't wait)
    if (extractedText) {
      analyzeContractWithAI(extractedText, data.title)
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
    return handleError(error)
  }
}
