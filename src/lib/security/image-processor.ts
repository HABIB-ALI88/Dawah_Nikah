import sharp from 'sharp'
import { getSupabaseAdminClient } from '@/lib/supabase/admin'

const ALLOWED_IMAGE_MIME = new Set(['image/jpeg', 'image/png', 'image/webp'])
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024 // 5 MB

/**
 * Validates raw file bytes against JPEG/PNG/WebP magic signatures
 * so spoofed Content-Type headers cannot bypass upload checks.
 */
export function detectImageMimeFromMagicBytes(buffer: Buffer): string | null {
  if (buffer.length < 12) return null

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return 'image/jpeg'
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return 'image/png'
  }
  // WebP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'image/webp'
  }

  return null
}

/**
 * Strips all EXIF/IPTC/XMP metadata (GPS, device model, timestamps),
 * normalizes to WebP, and creates a strongly blurred preview variant
 * so unauthorized viewers never receive original photo bytes.
 */
export async function processPrivateProfilePhoto(inputBuffer: Buffer): Promise<{
  cleanOriginalWebp: Buffer
  blurredPreviewWebp: Buffer
}> {
  if (inputBuffer.length === 0 || inputBuffer.length > MAX_UPLOAD_BYTES) {
    throw new Error('Photo must be non-empty and at most 5 MB')
  }

  const detectedMime = detectImageMimeFromMagicBytes(inputBuffer)
  if (!detectedMime || !ALLOWED_IMAGE_MIME.has(detectedMime)) {
    throw new Error('Only valid JPEG, PNG, or WebP images are permitted')
  }

  const cleanOriginalWebp = await sharp(inputBuffer)
    .rotate() // Apply orientation before stripping EXIF
    .resize(900, 1125, { fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 84 })
    .toBuffer()

  const blurredPreviewWebp = await sharp(cleanOriginalWebp)
    .resize(240, 300, { fit: 'inside', withoutEnlargement: true })
    .blur(26)
    .webp({ quality: 65 })
    .toBuffer()

  return { cleanOriginalWebp, blurredPreviewWebp }
}

/**
 * Generates a short-lived signed URL (default 90s) for private storage objects.
 * NEVER uses getPublicUrl().
 */
export async function createShortLivedSignedUrl(
  bucket: 'profile-photos' | 'verification-docs',
  objectPath: string,
  expiresInSeconds = 90,
): Promise<string | null> {
  const admin = getSupabaseAdminClient()
  const { data, error } = await admin.storage
    .from(bucket)
    .createSignedUrl(objectPath, expiresInSeconds)

  if (error || !data?.signedUrl) {
    return null
  }
  return data.signedUrl
}
