module.exports = [
"[externals]/node:crypto [external] (node:crypto, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("node:crypto", () => require("node:crypto"));

module.exports = mod;
}),
"[externals]/node:util [external] (node:util, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("node:util", () => require("node:util"));

module.exports = mod;
}),
"[project]/src/lib/password.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "DUMMY_HASH",
    ()=>DUMMY_HASH,
    "ensureAdminUser",
    ()=>ensureAdminUser,
    "hashPassword",
    ()=>hashPassword,
    "verifyPassword",
    ()=>verifyPassword
]);
var __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/node:crypto [external] (node:crypto, cjs)");
var __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$util__$5b$external$5d$__$28$node$3a$util$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/node:util [external] (node:util, cjs)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/db/index.ts [app-rsc] (ecmascript)");
;
;
;
const scryptAsync = (0, __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$util__$5b$external$5d$__$28$node$3a$util$2c$__cjs$29$__["promisify"])(__TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__["scrypt"]);
async function hashPassword(password) {
    const salt = (0, __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__["randomBytes"])(16);
    const hash = await scryptAsync(password, salt, 64);
    return `scrypt$${salt.toString("hex")}$${hash.toString("hex")}`;
}
async function verifyPassword(password, stored) {
    const [alg, saltHex, hashHex] = stored.split("$");
    if (alg !== "scrypt" || !saltHex || !hashHex) return false;
    const expected = Buffer.from(hashHex, "hex");
    const actual = await scryptAsync(password, Buffer.from(saltHex, "hex"), expected.length);
    return actual.length === expected.length && (0, __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__["timingSafeEqual"])(actual, expected);
}
const DUMMY_HASH = "scrypt$00000000000000000000000000000000$" + "00".repeat(64);
const FALLBACK_PASSWORD = "ganti-password-ini";
const MIN_PASSWORD_LENGTH = 8;
/** Username admin awal: selalu mengikuti environment, tidak pernah ditulis di kode. */ function configuredUsername() {
    const raw = (process.env.ADMIN_USERNAME ?? "").trim().toLowerCase();
    return (raw || "admin").slice(0, 60);
}
function configuredPassword() {
    const env = process.env.ADMIN_PASSWORD;
    if (env && env.length >= MIN_PASSWORD_LENGTH) return {
        password: env,
        fromEnv: true
    };
    return {
        password: FALLBACK_PASSWORD,
        fromEnv: false
    };
}
async function ensureAdminUser() {
    const username = configuredUsername();
    const { password, fromEnv } = configuredPassword();
    const existing = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["query"])("SELECT * FROM admin_users ORDER BY id ASC LIMIT 1");
    if (existing.length === 0) {
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["query"])("INSERT INTO admin_users (username, password_hash, must_change_password) VALUES ($1, $2, $3)", [
            username,
            await hashPassword(password),
            !fromEnv
        ]);
        return;
    }
    const user = existing[0];
    const needsUsername = user.username !== username;
    const needsReset = process.env.ADMIN_FORCE_RESET === "1" && fromEnv;
    if (needsUsername || needsReset) {
        const newUsername = needsUsername ? username : user.username;
        const newHash = needsReset ? await hashPassword(password) : user.password_hash;
        const newMustChange = needsReset ? false : user.must_change_password;
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$index$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["query"])("UPDATE admin_users SET username = $1, password_hash = $2, must_change_password = $3, updated_at = now() WHERE id = $4", [
            newUsername,
            newHash,
            newMustChange,
            user.id
        ]);
    }
}
}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__0b5.jid._.js.map