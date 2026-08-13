import { type NextRequest } from 'next/server';
import { getCiudadesEmergencia } from '@/lib/db';

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const departamento = searchParams.get('departamento') || undefined;
  const ciudades = await getCiudadesEmergencia({ departamento });
  return Response.json({ data: ciudades });
}
