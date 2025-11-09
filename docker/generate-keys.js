#!/usr/bin/env node

/**
 * Generate Supabase JWT Keys
 * 
 * This script generates ANON_KEY and SERVICE_ROLE_KEY for Supabase
 * 
 * Usage:
 *   node generate-keys.js [JWT_SECRET]
 * 
 * If JWT_SECRET is not provided, a random one will be generated.
 */

const crypto = require('crypto');

// Get JWT_SECRET from command line or generate a random one
const JWT_SECRET = process.argv[2] || crypto.randomBytes(32).toString('base64');

console.log('\n🔐 Supabase JWT Key Generator\n');
console.log('━'.repeat(60));
console.log('\n📝 JWT_SECRET (save this!):\n');
console.log(JWT_SECRET);
console.log('\n━'.repeat(60));

// Simple JWT generation without external dependencies
function base64UrlEncode(str) {
  return Buffer.from(str)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=/g, '');
}

function generateJWT(payload, secret) {
  const header = {
    alg: 'HS256',
    typ: 'JWT'
  };

  const encodedHeader = base64UrlEncode(JSON.stringify(header));
  const encodedPayload = base64UrlEncode(JSON.stringify(payload));
  
  const signature = crypto
    .createHmac('sha256', secret)
    .update(`${encodedHeader}.${encodedPayload}`)
    .digest('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=/g, '');

  return `${encodedHeader}.${encodedPayload}.${signature}`;
}

const now = Math.floor(Date.now() / 1000);
const tenYears = 10 * 365 * 24 * 60 * 60;

// Generate ANON key
const anonPayload = {
  role: 'anon',
  iss: 'supabase',
  iat: now,
  exp: now + tenYears
};

const anonToken = generateJWT(anonPayload, JWT_SECRET);

// Generate SERVICE_ROLE key
const servicePayload = {
  role: 'service_role',
  iss: 'supabase',
  iat: now,
  exp: now + tenYears
};

const serviceToken = generateJWT(servicePayload, JWT_SECRET);

console.log('\n🔑 ANON_KEY (public - use in frontend):\n');
console.log(anonToken);
console.log('\n━'.repeat(60));

console.log('\n🔐 SERVICE_ROLE_KEY (secret - server-side only!):\n');
console.log(serviceToken);
console.log('\n━'.repeat(60));

console.log('\n✅ Keys generated successfully!\n');
console.log('📋 Copy these to your .env file or Railway environment variables\n');

// Generate other required secrets
const dashboardPassword = crypto.randomBytes(16).toString('hex');
const secretKeyBase = crypto.randomBytes(32).toString('base64');
const vaultEncKey = crypto.randomBytes(16).toString('hex');
const pgMetaCryptoKey = crypto.randomBytes(16).toString('hex');
const logflarePublic = crypto.randomBytes(32).toString('hex');
const logflarePrivate = crypto.randomBytes(32).toString('hex');

console.log('\n🎲 Additional Secrets (optional but recommended):\n');
console.log(`DASHBOARD_PASSWORD=${dashboardPassword}`);
console.log(`SECRET_KEY_BASE=${secretKeyBase}`);
console.log(`VAULT_ENC_KEY=${vaultEncKey}`);
console.log(`PG_META_CRYPTO_KEY=${pgMetaCryptoKey}`);
console.log(`LOGFLARE_PUBLIC_ACCESS_TOKEN=${logflarePublic}`);
console.log(`LOGFLARE_PRIVATE_ACCESS_TOKEN=${logflarePrivate}`);
console.log('\n━'.repeat(60));
console.log('\n💡 Tip: Save all these values securely!\n');
