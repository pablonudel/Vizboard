import crypto from 'crypto';

const ENCRYPTION_KEY_HEX = process.env.ENCRYPTION_KEY;

if (!ENCRYPTION_KEY_HEX) {
  throw new Error("Missing ENCRYPTION_KEY environment variable. It should be a 64-char hexadecimal string.");
}

const ENCRYPTION_KEY = Buffer.from(ENCRYPTION_KEY_HEX, 'hex');

if (ENCRYPTION_KEY.length !== 32) {
  throw new Error(`ENCRYPTION_KEY must be 32 bytes (64 hex characters) long. Current length: ${ENCRYPTION_KEY.length} bytes.`);
}

const ALGORITHM = 'aes-256-gcm';
const IV_LENGTH = 12;

export function encrypt(text: string): string {
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv(ALGORITHM, ENCRYPTION_KEY, iv);

  let encrypted = cipher.update(text, 'utf8', 'hex');
  encrypted += cipher.final('hex');

  const authTag = cipher.getAuthTag();

  return `${iv.toString('hex')}:${encrypted}:${authTag.toString('hex')}`;
}

export function decrypt(encryptedTextWithMeta: string): string {
  const textParts = encryptedTextWithMeta.split(':');

  if (textParts.length !== 3) {
    throw new Error("Invalid encrypted text format. Expected IV:EncryptedText:AuthTag.");
  }

  const iv = Buffer.from(textParts[0], 'hex');
  const encryptedText = textParts[1];
  const authTag = Buffer.from(textParts[2], 'hex');

  const decipher = crypto.createDecipheriv(ALGORITHM, ENCRYPTION_KEY, iv);
  decipher.setAuthTag(authTag);

  try {
    let decrypted = decipher.update(encryptedText, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    return decrypted;
  } catch (error: unknown) {
    if (error instanceof Error) {
      console.error('Decryption failed:', error.message);
    } else {
      console.error('Decryption failed with an unknown error.');
    }
    throw new Error('Authentication failed or data corrupted. Cannot decrypt.');
  }
}
