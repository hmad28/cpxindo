import { db } from "../index";
import { users, sessions } from "../schema";
import { eq, and, gt, lt, or } from "drizzle-orm";
import { randomBytes, createHash, scrypt as nodeScrypt, timingSafeEqual } from "crypto";
const SCRYPT_N = 16384;
const SCRYPT_R = 8;
const SCRYPT_P = 1;
const KEY_LEN = 32;

function deriveScryptKey(password: string, salt: string, n: number, r: number, p: number): Promise<Buffer> {
    return new Promise((resolve, reject) => {
        nodeScrypt(
            password,
            salt,
            KEY_LEN,
            { N: n, r, p, maxmem: 128 * 1024 * 1024 },
            (error, derivedKey) => {
                if (error) {
                    reject(error);
                    return;
                }

                resolve(derivedKey as Buffer);
            }
        );
    });
}

/**
 * Hash password with scrypt.
 */
export async function hashPassword(password: string): Promise<string> {
    const salt = randomBytes(16).toString("hex");
    const derivedKey = await deriveScryptKey(password, salt, SCRYPT_N, SCRYPT_R, SCRYPT_P);
    return `scrypt$${SCRYPT_N}$${SCRYPT_R}$${SCRYPT_P}$${salt}$${derivedKey.toString("hex")}`;
}

/**
 * Verify password against stored hash
 */
export async function verifyPassword(password: string, storedHash: string): Promise<boolean> {
    if (storedHash.startsWith("scrypt$")) {
        const parts = storedHash.split("$");
        if (parts.length !== 6) return false;

        const n = Number(parts[1]);
        const r = Number(parts[2]);
        const p = Number(parts[3]);
        const salt = parts[4];
        const hash = parts[5];
        if (!Number.isFinite(n) || !Number.isFinite(r) || !Number.isFinite(p) || !salt || !hash) {
            return false;
        }

        const derivedKey = await deriveScryptKey(password, salt, n, r, p);

        const expected = Buffer.from(hash, "hex");
        if (expected.length !== derivedKey.length) return false;
        return timingSafeEqual(expected, derivedKey);
    }

    // Backward compatibility for old sha256 salt:hash format.
    const [salt, hash] = storedHash.split(":");
    if (!salt || !hash) return false;
    const inputHash = createHash("sha256").update(password + salt).digest("hex");
    const expected = Buffer.from(hash, "hex");
    const actual = Buffer.from(inputHash, "hex");
    if (expected.length !== actual.length) return false;
    return timingSafeEqual(expected, actual);
}

/**
 * Generate secure random session token
 */
export function generateSessionToken(): string {
    return randomBytes(32).toString("hex");
}

function hashSessionToken(token: string): string {
    return createHash("sha256").update(token).digest("hex");
}

/**
 * Create new session for user
 */
export async function createSession(
    userId: string,
    options?: { ipAddress?: string; userAgent?: string }
) {
    const token = generateSessionToken();
    const tokenHash = hashSessionToken(token);
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

    await db.insert(sessions).values({
        userId,
        token: tokenHash,
        expiresAt,
        ipAddress: options?.ipAddress,
        userAgent: options?.userAgent,
    });

    return { token, expiresAt };
}

/**
 * Validate session token and return user
 */
export async function validateSession(token: string) {
    const tokenHash = hashSessionToken(token);
    const result = await db
        .select({
            session: sessions,
            user: users,
        })
        .from(sessions)
        .innerJoin(users, eq(sessions.userId, users.id))
        .where(
            and(
                or(eq(sessions.token, tokenHash), eq(sessions.token, token)),
                gt(sessions.expiresAt, new Date()),
                eq(users.isActive, true)
            )
        )
        .limit(1);

    if (result.length === 0) return null;

    if (result[0].session.token === token) {
        await db
            .update(sessions)
            .set({ token: tokenHash })
            .where(eq(sessions.id, result[0].session.id));
    }

    return {
        session: result[0].session,
        user: {
            id: result[0].user.id,
            email: result[0].user.email,
            name: result[0].user.name,
            role: result[0].user.role,
            image: result[0].user.image,
        },
    };
}

/**
 * Delete session (logout)
 */
export async function deleteSession(token: string) {
    const tokenHash = hashSessionToken(token);
    await db.delete(sessions).where(or(eq(sessions.token, tokenHash), eq(sessions.token, token)));
}

/**
 * Delete all sessions for user
 */
export async function deleteAllUserSessions(userId: string) {
    await db.delete(sessions).where(eq(sessions.userId, userId));
}

/**
 * Clean up expired sessions
 */
export async function cleanupExpiredSessions() {
    await db.delete(sessions).where(lt(sessions.expiresAt, new Date()));
}

/**
 * Get user by email (for login)
 */
export async function getUserByEmail(email: string) {
    const result = await db
        .select()
        .from(users)
        .where(eq(users.email, email.toLowerCase()))
        .limit(1);

    return result[0] || null;
}

/**
 * Update last login timestamp
 */
export async function updateLastLogin(userId: string) {
    await db
        .update(users)
        .set({ lastLoginAt: new Date() })
        .where(eq(users.id, userId));
}
