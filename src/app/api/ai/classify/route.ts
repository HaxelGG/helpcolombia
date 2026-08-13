import { type NextRequest } from 'next/server';
import { analyzeEmergency } from '@/lib/ai-triage';

const rateLimitMap = new Map<string, { count: number; resetAt: number }>();
const RATE_LIMIT = 10;
const RATE_WINDOW = 60_000;

export async function POST(request: NextRequest) {
  const ip = request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'unknown';

  const now = Date.now();
  const entry = rateLimitMap.get(ip);
  if (entry && now < entry.resetAt) {
    if (entry.count >= RATE_LIMIT) {
      return Response.json({ error: 'Demasiadas solicitudes. Intenta de nuevo en un minuto.' }, { status: 429 });
    }
    entry.count++;
  } else {
    rateLimitMap.set(ip, { count: 1, resetAt: now + RATE_WINDOW });
  }

  try {
    const { descripcion } = await request.json();
    if (!descripcion) return Response.json({ error: 'Descripción requerida' }, { status: 400 });

    const result = await analyzeEmergency(descripcion);
    return Response.json(result);
  } catch {
    return Response.json({ tipo: "otro", prioridad: "alta" });
  }
}
