import "server-only";
import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const scryptAsync = promisify(scrypt) as (pw: string, salt: Buffer, len: number) => Promise<Buffer>;

export function isValidPin(pin: string) {
  return /^\d{4}$/.test(pin);
}

export async function hashPin(pin: string) {
  const salt = randomBytes(16);
  const hash = await scryptAsync(pin, salt, 32);
  return `scrypt:${salt.toString("hex")}:${hash.toString("hex")}`;
}

export async function verifyPin(pin: string, stored: string) {
  const [, saltHex, hashHex] = stored.split(":");
  if (!saltHex || !hashHex) return false;
  const hash = await scryptAsync(pin, Buffer.from(saltHex, "hex"), 32);
  return timingSafeEqual(hash, Buffer.from(hashHex, "hex"));
}

// Freno contra adivinar el PIN: 5 intentos fallidos → 1 minuto de espera.
const failures = new Map<string, { count: number; until: number }>();

export function lockedSeconds(userId: string) {
  const f = failures.get(userId);
  if (!f || f.until < Date.now()) return 0;
  return Math.ceil((f.until - Date.now()) / 1000);
}

export function registerFailure(userId: string) {
  const f = failures.get(userId) ?? { count: 0, until: 0 };
  f.count += 1;
  if (f.count >= 5) {
    f.until = Date.now() + 60_000;
    f.count = 0;
  }
  failures.set(userId, f);
}

export function clearFailures(userId: string) {
  failures.delete(userId);
}
