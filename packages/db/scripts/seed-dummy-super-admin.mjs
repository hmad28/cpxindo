import { neon } from "@neondatabase/serverless";
import { randomBytes, scryptSync } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const SCRIPT_DIR = resolve(fileURLToPath(new URL(".", import.meta.url)));
const ROOT_DIR = resolve(SCRIPT_DIR, "../../..");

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

        if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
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
if (!DATABASE_URL) {
    throw new Error("DATABASE_URL is required");
}

const DUMMY_EMAIL = "superadmin@cpxindo.local";
const DUMMY_PASSWORD = "Admin12345!";
const DUMMY_NAME = "Dummy Super Admin";

const SCRYPT_N = 16384;
const SCRYPT_R = 8;
const SCRYPT_P = 1;
const KEY_LEN = 32;

const salt = randomBytes(16).toString("hex");
const derivedKey = scryptSync(DUMMY_PASSWORD, salt, KEY_LEN, {
    N: SCRYPT_N,
    r: SCRYPT_R,
    p: SCRYPT_P,
    maxmem: 128 * 1024 * 1024,
});
const passwordHash = `scrypt$${SCRYPT_N}$${SCRYPT_R}$${SCRYPT_P}$${salt}$${derivedKey.toString("hex")}`;

const sql = neon(DATABASE_URL);

const rows = await sql`
    insert into users (email, name, password, role, is_active, created_at, updated_at)
    values (${DUMMY_EMAIL}, ${DUMMY_NAME}, ${passwordHash}, 'super_admin', true, now(), now())
    on conflict (email)
    do update set
        name = excluded.name,
        password = excluded.password,
        role = 'super_admin',
        is_active = true,
        updated_at = now()
    returning id, email, role, is_active
`;

await sql`delete from sessions where user_id = ${rows[0].id}`;

console.log("Dummy super admin seeded successfully.");
console.log(`Email: ${DUMMY_EMAIL}`);
console.log(`Password: ${DUMMY_PASSWORD}`);
