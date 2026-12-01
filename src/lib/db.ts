import { Pool } from 'pg';

/**
 * Server-only Postgres pool. Admin write operations use the direct database
 * connection so the publishable key never needs write privileges.
 */
const globalForPool = globalThis as unknown as { scholarMatchPool?: Pool };

export function getPool(): Pool {
  if (!globalForPool.scholarMatchPool) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) throw new Error('DATABASE_URL is not configured');

    globalForPool.scholarMatchPool = new Pool({
      connectionString,
      ssl: { rejectUnauthorized: false },
      max: 5,
      connectionTimeoutMillis: 15000,
      idleTimeoutMillis: 30000,
    });
  }
  return globalForPool.scholarMatchPool;
}

export async function query<T = Record<string, unknown>>(
  text: string,
  params: unknown[] = []
): Promise<T[]> {
  const result = await getPool().query(text, params);
  return result.rows as T[];
}
