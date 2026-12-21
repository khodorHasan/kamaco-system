import "server-only";
import {
  createHash,
  scrypt,
  timingSafeEqual,
  type ScryptOptions,
} from "node:crypto";

const MAX_PASSWORD_LENGTH = 256;

function scryptAsync(
  password: string,
  salt: Buffer,
  keylen: number,
  options: ScryptOptions,
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(password, salt, keylen, options, (err, key) =>
      err ? reject(err) : resolve(key),
    );
  });
}

interface ParsedHash {
  N: number;
  r: number;
  p: number;
  salt: Buffer;
  hash: Buffer;
}

function parseHash(stored: string): ParsedHash {
  const parts = stored.trim().split(":");
  if (parts.length !== 6 || parts[0] !== "scrypt") {
    throw new Error("AUTH_PASSWORD_HASH has an invalid format.");
  }
  const N = Number(parts[1]);
  const r = Number(parts[2]);
  const p = Number(parts[3]);
  const salt = Buffer.from(parts[4], "base64url");
  const hash = Buffer.from(parts[5], "base64url");
  const validN =
    Number.isInteger(N) && N >= 16384 && N <= 65536 && (N & (N - 1)) === 0;
  if (
    !validN ||
    !(r >= 1 && r <= 16) ||
    !(p >= 1 && p <= 4) ||
    salt.length < 16 ||
    hash.length < 32
  ) {
    throw new Error("AUTH_PASSWORD_HASH has invalid parameters.");
  }
  return { N, r, p, salt, hash };
}

/** Constant-time string comparison (hashes both sides first so lengths never leak). */
function safeEqual(a: string, b: string): boolean {
  const ha = createHash("sha256").update(a).digest();
  const hb = createHash("sha256").update(b).digest();
  return timingSafeEqual(ha, hb);
}

/**
 * Checks the shared username/password against AUTH_USERNAME / AUTH_PASSWORD_HASH.
 * Always performs the full scrypt work and both comparisons, so timing does not
 * reveal which of the two was wrong.
 */
export async function verifyCredentials(
  username: string,
  password: string,
): Promise<boolean> {
  const expectedUser = process.env.AUTH_USERNAME;
  const stored = process.env.AUTH_PASSWORD_HASH;
  if (!expectedUser || !stored) {
    throw new Error("AUTH_USERNAME and AUTH_PASSWORD_HASH must be set.");
  }
  const parsed = parseHash(stored);

  const candidate = password.length > MAX_PASSWORD_LENGTH ? "" : password;
  const derived = await scryptAsync(
    candidate,
    parsed.salt,
    parsed.hash.length,
    {
      N: parsed.N,
      r: parsed.r,
      p: parsed.p,
      maxmem: 256 * parsed.N * parsed.r,
    },
  );

  const userOk = safeEqual(username, expectedUser);
  const passOk =
    password.length <= MAX_PASSWORD_LENGTH &&
    timingSafeEqual(derived, parsed.hash);
  return userOk && passOk;
}
