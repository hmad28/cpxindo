import { neon } from "@neondatabase/serverless";
import { randomBytes, scryptSync } from "node:crypto";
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

const DATABASE_URL = process.env.DATABASE_URL;
const ADMIN_EMAIL = process.env.ADMIN_EMAIL;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;
const ADMIN_NAME = process.env.ADMIN_NAME || "Administrator";
const ADMIN_UPDATE_EXISTING = process.env.ADMIN_UPDATE_EXISTING === "true";

if (!DATABASE_URL) {
    throw new Error("DATABASE_URL is required");
}

if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
    throw new Error("ADMIN_EMAIL and ADMIN_PASSWORD are required");
}

if (ADMIN_PASSWORD.length < 8) {
    throw new Error("ADMIN_PASSWORD must be at least 8 characters");
}

const normalizedEmail = ADMIN_EMAIL.trim().toLowerCase();

const SCRYPT_N = 16384;
const SCRYPT_R = 8;
const SCRYPT_P = 1;
const KEY_LEN = 32;

const salt = randomBytes(16).toString("hex");
const derivedKey = scryptSync(ADMIN_PASSWORD, salt, KEY_LEN, {
    N: SCRYPT_N,
    r: SCRYPT_R,
    p: SCRYPT_P,
    maxmem: 128 * 1024 * 1024,
});
const passwordHash = `scrypt$${SCRYPT_N}$${SCRYPT_R}$${SCRYPT_P}$${salt}$${derivedKey.toString("hex")}`;

const sql = neon(DATABASE_URL);

const rows = ADMIN_UPDATE_EXISTING
    ? await sql`
        insert into users (email, name, password, role, is_active, created_at, updated_at)
        values (${normalizedEmail}, ${ADMIN_NAME}, ${passwordHash}, 'super_admin', true, now(), now())
        on conflict (email)
        do update set
            name = excluded.name,
            password = excluded.password,
            role = 'super_admin',
            is_active = true,
            updated_at = now()
        returning email, role, is_active
    `
    : await sql`
        insert into users (email, name, password, role, is_active, created_at, updated_at)
        values (${normalizedEmail}, ${ADMIN_NAME}, ${passwordHash}, 'super_admin', true, now(), now())
        on conflict (email) do nothing
        returning email, role, is_active
    `;

if (rows.length === 0) {
    console.log(
        "Admin user already exists. No changes made. Set ADMIN_UPDATE_EXISTING=true to rotate password and update role/status."
    );
} else {
    const account = rows[0];
    console.log(`Admin account is ready: ${account.email} (role=${account.role}, active=${account.is_active})`);
}
