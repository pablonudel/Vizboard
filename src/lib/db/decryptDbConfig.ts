import { decrypt } from "@/lib/crypto/crypto";

export function decryptDbConfig(encryptedDbAccess: string) {
  const decrypted = decrypt(encryptedDbAccess);
  return JSON.parse(decrypted);
}