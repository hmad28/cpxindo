import { neon } from "@neondatabase/serverless";
import { createHash, scryptSync, timingSafeEqual } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const SCRIPT_DIR = resolve(fileURLToPath(new URL(".", import.meta.url)));
const ROOT_DIR = resolve(SCRIPT_DIR, "..");

function loadEnvFileIfExists(relativePath) {
    const filePath = resolve(ROOT_DIR, relativePath);
    if (!existsSync(filePath)) return;

    const content = readFileSync(filePath, "utf8");
    for (const line of content.split(/\r?\n/)) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith("#")) continue;
        const eqIndex = trimmed.indexOf("=");
        if (eqIndex < 1) continue;

        const key = trimmed.slice(0, eqIndex).trim();
        let value = trimmed.slice(eqIndex + 1).trim();
        if (
            (value.startsWith('"') && value.endsWith('"')) ||
            (value.startsWith("'") && value.endsWith("'"))
        ) {
            value = value.slice(1, -1);
        }

        if (!(key in process.env)) {
            process.env[key] = value;
        }
    }
}

loadEnvFileIfExists(".env");
loadEnvFileIfExists(".env.local");
loadEnvFileIfExists("apps/admin/.env");
loadEnvFileIfExists("apps/admin/.env.local");
loadEnvFileIfExists("packages/db/.env");
loadEnvFileIfExists("packages/db/.env.local");

function verifyPassword(password, storedHash) {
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

        const derivedKey = scryptSync(password, salt, 32, {
            N: n,
            r,
            p,
            maxmem: 128 * 1024 * 1024,
        });

        const expected = Buffer.from(hash, "hex");
        if (expected.length !== derivedKey.length) return false;
        return timingSafeEqual(expected, derivedKey);
    }

    const [salt, hash] = storedHash.split(":");
    if (!salt || !hash) return false;
    const inputHash = createHash("sha256").update(password + salt).digest("hex");
    const expected = Buffer.from(hash, "hex");
    const actual = Buffer.from(inputHash, "hex");
    if (expected.length !== actual.length) return false;
    return timingSafeEqual(expected, actual);
}

const DATABASE_URL = process.env.DATABASE_URL;
const ADMIN_EMAIL = process.env.ADMIN_EMAIL;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;

if (!DATABASE_URL) throw new Error("DATABASE_URL is required");
if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
    throw new Error("ADMIN_EMAIL and ADMIN_PASSWORD are required");
}

const sql = neon(DATABASE_URL);
const email = ADMIN_EMAIL.trim().toLowerCase();

const rows = await sql`
    select id, email, role, is_active, password
    from users
    where email = ${email}
    limit 1
`;

if (rows.length === 0) {
    console.log("NO_USER");
    process.exit(0);
}

const user = rows[0];
const ok = verifyPassword(ADMIN_PASSWORD, user.password);
console.log(
    JSON.stringify(
        {
            email: user.email,
            role: user.role,
            isActive: user.is_active,
            passwordMatch: ok,
            hashFormat: user.password.startsWith("scrypt$") ? "scrypt" : "legacy",
        },
        null,
        2
    )
);
