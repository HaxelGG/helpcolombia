import { type NextRequest } from 'next/server';
import { neon } from '@neondatabase/serverless';

function db() { const cs = process.env.DATABASE_URL; if (!cs) throw new Error('DB'); return neon(cs); }

export async function GET() {
  const sql = db();
  await sql`
    CREATE TABLE IF NOT EXISTS push_subscriptions (
      id TEXT PRIMARY KEY,
      subscription TEXT NOT NULL,
      ciudad TEXT,
      created_at TIMESTAMPTZ DEFAULT NOW()
    )
  `;
  const rows = await sql`SELECT id, ciudad, created_at FROM push_subscriptions ORDER BY created_at DESC LIMIT 100`;
  return Response.json({ data: rows.length });
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { subscription, ciudad } = body;
  if (!subscription) return Response.json({ error: 'subscription requerida' }, { status: 400 });

  const sql = db();
  await sql`
    CREATE TABLE IF NOT EXISTS push_subscriptions (
      id TEXT PRIMARY KEY,
      subscription TEXT NOT NULL,
      ciudad TEXT,
      created_at TIMESTAMPTZ DEFAULT NOW()
    )
  `;

  const id = crypto.randomUUID();
  await sql`INSERT INTO push_subscriptions (id, subscription, ciudad) VALUES (${id}, ${JSON.stringify(subscription)}, ${ciudad || null})`;
  return Response.json({ data: { id } }, { status: 201 });
}
