/**
 * Auth Web — sans expo-crypto (non disponible / non résolu sur le bundler web).
 * Hash simple pour compatibilité ; sur mobile, lib/auth.ts utilise expo-crypto (SHA256 + sel).
 */
const SEP = ':';

function simpleHash(password: string): string {
  let h = 0;
  for (let i = 0; i < password.length; i++) {
    h = ((h << 5) - h + password.charCodeAt(i)) | 0;
  }
  return (h >>> 0).toString(36) + password.length.toString(36);
}

export async function hashPassword(password: string): Promise<string> {
  return 'legacy' + SEP + simpleHash(password);
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  if (!stored || !password) return false;
  const parts = stored.split(SEP);
  if (parts.length !== 2) return false;
  const [saltHex, storedHash] = parts;
  if (saltHex === 'legacy') return simpleHash(password) === storedHash;
  return false;
}

const MAX_LENGTH = 200;

export function sanitizeString(value: string): string {
  return value.trim().slice(0, MAX_LENGTH).replace(/[<>]/g, '');
}

export function isValidPassword(password: string): boolean {
  return password.length >= 4 && password.length <= 128;
}
