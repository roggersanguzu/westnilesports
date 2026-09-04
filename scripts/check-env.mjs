import fs from "node:fs";

const path = ".env.local";
if (!fs.existsSync(path)) {
  console.error("Missing .env.local. Copy .env.example and supply deployment credentials.");
  process.exit(1);
}

const env = Object.fromEntries(
  fs.readFileSync(path, "utf8").split(/\r?\n/)
    .filter((line) => /^[A-Za-z_][A-Za-z0-9_]*=/.test(line))
    .map((line) => { const index = line.indexOf("="); return [line.slice(0, index), line.slice(index + 1).replace(/^['"]|['"]$/g, "")]; }),
);
const required = ["NEXT_PUBLIC_APP_URL", "MONGODB_URI", "MONGODB_DB", "AUTH_SECRET", "SUPERADMIN_NAME", "SUPERADMIN_EMAIL", "SUPERADMIN_PASSWORD"];
const obsolete = ["NEXT_PUBLIC_SITE_NAME", "NEXT_PUBLIC_SITE_DESCRIPTION", "NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET", "CLOUDINARY_URL", "X_BEARER_TOKEN", "X_ACCOUNT_HANDLE", "ESPN_REFERENCE_URL", "SKY_SPORTS_REFERENCE_URL", "FLASHSCORE_REFERENCE_URL", "SOFASCORE_REFERENCE_URL", "SUPERSPORT_REFERENCE_URL", "FUFA_REFERENCE_URL", "KAWOWO_REFERENCE_URL", "SMTP_HOST", "SMTP_PORT", "SMTP_USER", "SMTP_PASS", "EMAIL_FROM", "NEWSROOM_EMAIL", "RATE_LIMIT_MAX", "RATE_LIMIT_WINDOW_MS"];
const errors = [];
const warnings = [];
for (const key of required) if (!env[key]) errors.push(`${key}: missing`);
if (env.MONGODB_URI && /\/\/(?:USERNAME|YOUR_USERNAME):|:(?:PASSWORD|YOUR_PASSWORD)@|@(?:CLUSTER|YOUR_CLUSTER)\.|placeholder|example\.com/i.test(env.MONGODB_URI)) errors.push("MONGODB_URI: replace the template with your MongoDB Atlas connection string");
for (const key of ["AUTH_SECRET", "JWT_SECRET", "CRON_SECRET", "ADMIN_BOOTSTRAP_SECRET"]) {
  if (env[key] && (env[key].length < 32 || /change|replace|example|placeholder/i.test(env[key]))) errors.push(`${key}: replace with at least 32 random characters`);
}
if (env.SUPERADMIN_PASSWORD && env.SUPERADMIN_PASSWORD.length < 8) errors.push("SUPERADMIN_PASSWORD: must contain at least 8 characters");
if (env.CLOUDINARY_URL && !env.CLOUDINARY_URL.startsWith("cloudinary://")) warnings.push("CLOUDINARY_URL: malformed and unused; remove it");
for (const key of obsolete) if (key in env) warnings.push(`${key}: not read by the application and can be removed`);

console.log(`Environment audit: ${errors.length} error(s), ${warnings.length} warning(s). Values were not displayed.`);
for (const message of errors) console.error(`ERROR ${message}`);
for (const message of warnings) console.warn(`WARN  ${message}`);
process.exitCode = errors.length ? 1 : 0;
