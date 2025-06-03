import { decrypt } from "@/lib/crypto/crypto";

export function decryptDbConfig(encryptedDbAccess: unknown) {
  if (!encryptedDbAccess || typeof encryptedDbAccess !== "string") {
    throw new Error("Invalid or missing dbAccess for this project.");
  }
  const decrypted = decrypt(encryptedDbAccess);
  return JSON.parse(decrypted);
}