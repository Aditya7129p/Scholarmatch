/**
 * Applies supabase/schema.sql and supabase/seed.sql to the configured database.
 * Uses the server-only DATABASE_URL, never the public publishable key.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import pg from 'pg';
import { seedScholarships } from './seed-data.mjs';

const { Pool } = pg;

function loadEnvFile(file) {
  let contents;
  try {
    contents = readFileSync(resolve(process.cwd(), file), 'utf8');
  } catch {
    return;
  }
  for (const line of contents.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const index = trimmed.indexOf('=');
    if (index === -1) continue;
    const key = trimmed.slice(0, index).trim();
    const value = trimmed.slice(index + 1).trim().replace(/^["']|["']$/g, '');
    if (!process.env[key]) process.env[key] = value;
  }
}

loadEnvFile('.env.local');

if (!process.env.DATABASE_URL) {
  console.error('DATABASE_URL is missing. Add it to .env.local.');
  process.exit(1);
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
  connectionTimeoutMillis: 20000,
});

const client = await pool.connect();

try {
  console.log('Applying schema...');
  await client.query(readFileSync(resolve('supabase/schema.sql'), 'utf8'));
  console.log('Schema ready.');

  console.log('Seeding quiz questions and live updates...');
  await client.query(readFileSync(resolve('supabase/seed.sql'), 'utf8'));

  console.log('Seeding the scholarship catalogue...');
  const seeded = await seedScholarships(client);

  // Records from the first seed that have been replaced by researched versions.
  await client.query(
    `delete from public.scholarships where slug = any($1::text[])`,
    [['central-sector-nsp', 'nsp-merit-means-minority', 'reliance-foundation-grant']]
  );

  const { rows } = await client.query('select count(*)::int as count from public.scholarships');
  console.log(`Seed complete. ${seeded} records applied, ${rows[0].count} scholarships in the database.`);
} catch (error) {
  console.error('Database setup failed:', error.message);
  process.exitCode = 1;
} finally {
  client.release();
  await pool.end();
}
