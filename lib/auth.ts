/**
 * Sécurité authentification — hash avec sel + SHA256 (expo-crypto).
 * Fallback hash simple si expo-crypto indisponible (ex. web sans HTTPS).
 */
import * as Crypto from 'expo-crypto';

const SALT_LENGTH = 32;
const SEP = ':';

function simpleHash(password: string): string {
  let h = 0;
  for (let i = 0; i < password.length; i++) {
    h = ((h << 5) - h + password.charCodeAt(i)) | 0;
  }
  return (h >>> 0).toString(36) + password.length.toString(36);
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function hashPassword(password: string): Promise<string> {
  try {
    const saltBytes = await Crypto.getRandomBytesAsync(SALT_LENGTH);
    const saltHex = bytesToHex(saltBytes);
    const toHash = saltHex + password;
    const hashHex = await Crypto.digestStringAsync(
      Crypto.CryptoDigestAlgorithm.SHA256,
      toHash,
      { encoding: Crypto.CryptoEncoding.HEX }
    );
    return saltHex + SEP + hashHex;
  } catch {
    return 'legacy' + SEP + simpleHash(password);
  }
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  if (!stored || !password) return false;
  const parts = stored.split(SEP);
  if (parts.length !== 2) return false;
  const [saltHex, storedHash] = parts;
  if (saltHex === 'legacy') {
    return simpleHash(password) === storedHash;
  }
  try {
    const toHash = saltHex + password;
    const hashHex = await Crypto.digestStringAsync(
      Crypto.CryptoDigestAlgorithm.SHA256,
      toHash,
      { encoding: Crypto.CryptoEncoding.HEX }
    );
    return hashHex === storedHash;
  } catch {
    return false;
  }
}

/** Validation des entrées (sécurité) */
const MAX_LENGTH = 200;

export function sanitizeString(value: string): string {
  return value.trim().slice(0, MAX_LENGTH).replace(/[<>]/g, '');
}

export function isValidPassword(password: string): boolean {
  return password.length >= 4 && password.length <= 128;
}
