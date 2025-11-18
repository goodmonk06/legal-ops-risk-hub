/**
 * Storage Adapter Interface
 *
 * Allows pluggable storage providers (S3, R2, Azure Blob, Local FS, etc.)
 */

export interface StorageUploadOptions {
  contentType?: string
  metadata?: Record<string, string>
}

export interface StorageUploadResult {
  key: string
  url?: string
}

export interface IStorageAdapter {
  /**
   * Upload a file to storage
   */
  upload(
    buffer: Buffer,
    key: string,
    options?: StorageUploadOptions
  ): Promise<StorageUploadResult>

  /**
   * Download a file from storage
   */
  download(key: string): Promise<Buffer>

  /**
   * Generate a signed/temporary URL for accessing a file
   */
  getSignedUrl(key: string, expiresIn?: number): Promise<string>

  /**
   * Delete a file from storage
   */
  delete(key: string): Promise<void>

  /**
   * Check if a file exists
   */
  exists(key: string): Promise<boolean>

  /**
   * Get adapter name
   */
  getName(): string
}

/**
 * S3-compatible storage adapter (AWS S3, Cloudflare R2, MinIO, etc.)
 */
export class S3StorageAdapter implements IStorageAdapter {
  private s3Client: any
  private bucketName: string

  constructor(config: {
    endpoint?: string
    region: string
    accessKeyId: string
    secretAccessKey: string
    bucketName: string
  }) {
    // Lazy load S3 client to avoid circular dependencies
    const { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand, HeadObjectCommand } =
      require('@aws-sdk/client-s3')
    const { getSignedUrl: getS3SignedUrl } = require('@aws-sdk/s3-request-presigner')

    this.s3Client = new S3Client({
      endpoint: config.endpoint,
      region: config.region,
      credentials: {
        accessKeyId: config.accessKeyId,
        secretAccessKey: config.secretAccessKey,
      },
    })
    this.bucketName = config.bucketName
  }

  getName(): string {
    return 's3'
  }

  async upload(
    buffer: Buffer,
    key: string,
    options?: StorageUploadOptions
  ): Promise<StorageUploadResult> {
    const { PutObjectCommand } = require('@aws-sdk/client-s3')

    const command = new PutObjectCommand({
      Bucket: this.bucketName,
      Key: key,
      Body: buffer,
      ContentType: options?.contentType,
      Metadata: options?.metadata,
    })

    await this.s3Client.send(command)

    return { key }
  }

  async download(key: string): Promise<Buffer> {
    const { GetObjectCommand } = require('@aws-sdk/client-s3')

    const command = new GetObjectCommand({
      Bucket: this.bucketName,
      Key: key,
    })

    const response = await this.s3Client.send(command)
    const bytes = await response.Body?.transformToByteArray()
    return Buffer.from(bytes || [])
  }

  async getSignedUrl(key: string, expiresIn: number = 3600): Promise<string> {
    const { GetObjectCommand } = require('@aws-sdk/client-s3')
    const { getSignedUrl } = require('@aws-sdk/s3-request-presigner')

    const command = new GetObjectCommand({
      Bucket: this.bucketName,
      Key: key,
    })

    return await getSignedUrl(this.s3Client, command, { expiresIn })
  }

  async delete(key: string): Promise<void> {
    const { DeleteObjectCommand } = require('@aws-sdk/client-s3')

    const command = new DeleteObjectCommand({
      Bucket: this.bucketName,
      Key: key,
    })

    await this.s3Client.send(command)
  }

  async exists(key: string): Promise<boolean> {
    const { HeadObjectCommand } = require('@aws-sdk/client-s3')

    try {
      const command = new HeadObjectCommand({
        Bucket: this.bucketName,
        Key: key,
      })

      await this.s3Client.send(command)
      return true
    } catch (error: any) {
      if (error.name === 'NotFound') {
        return false
      }
      throw error
    }
  }
}

/**
 * Local filesystem storage adapter (for development)
 */
export class LocalStorageAdapter implements IStorageAdapter {
  constructor(private basePath: string = './storage') {}

  getName(): string {
    return 'local'
  }

  async upload(
    buffer: Buffer,
    key: string,
    options?: StorageUploadOptions
  ): Promise<StorageUploadResult> {
    const fs = require('fs/promises')
    const path = require('path')

    const fullPath = path.join(this.basePath, key)
    const dir = path.dirname(fullPath)

    await fs.mkdir(dir, { recursive: true })
    await fs.writeFile(fullPath, buffer)

    return { key, url: `file://${fullPath}` }
  }

  async download(key: string): Promise<Buffer> {
    const fs = require('fs/promises')
    const path = require('path')

    const fullPath = path.join(this.basePath, key)
    return await fs.readFile(fullPath)
  }

  async getSignedUrl(key: string): Promise<string> {
    const path = require('path')
    const fullPath = path.join(this.basePath, key)
    return `file://${fullPath}`
  }

  async delete(key: string): Promise<void> {
    const fs = require('fs/promises')
    const path = require('path')

    const fullPath = path.join(this.basePath, key)
    await fs.unlink(fullPath)
  }

  async exists(key: string): Promise<boolean> {
    const fs = require('fs/promises')
    const path = require('path')

    try {
      const fullPath = path.join(this.basePath, key)
      await fs.access(fullPath)
      return true
    } catch {
      return false
    }
  }
}
