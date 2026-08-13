import { type NextRequest } from 'next/server';
import { put } from '@vercel/blob';
import { getSubsidios, createSubsidio, updateSubsidioEstado } from '@/lib/db';

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const estado = searchParams.get('estado') || undefined;
  const departamento = searchParams.get('departamento') || undefined;
  const municipio = searchParams.get('municipio') || undefined;
  const subsidios = await getSubsidios({ estado, departamento, municipio });
  return Response.json({ data: subsidios });
}

export async function POST(request: NextRequest) {
  const formData = await request.formData();

  const nombre_solicitante = formData.get('nombre_solicitante') as string;
  const tipo_documento = formData.get('tipo_documento') as string;
  const numero_documento = formData.get('numero_documento') as string;
  const telefono = formData.get('telefono') as string;
  const email = formData.get('email') as string | null;
  const direccion_vivienda = formData.get('direccion_vivienda') as string;
  const latitud_vivienda = formData.get('latitud_vivienda') ? parseFloat(formData.get('latitud_vivienda') as string) : null;
  const longitud_vivienda = formData.get('longitud_vivienda') ? parseFloat(formData.get('longitud_vivienda') as string) : null;
  const municipio = formData.get('municipio') as string;
  const departamento = formData.get('departamento') as string;
  const tipo_vivienda = formData.get('tipo_vivienda') as string | null;
  const estado_vivienda = formData.get('estado_vivienda') as string;
  const num_habitantes = formData.get('num_habitantes') ? parseInt(formData.get('num_habitantes') as string) : null;
  const num_familiares_fallecidos = formData.get('num_familiares_fallecidos') ? parseInt(formData.get('num_familiares_fallecidos') as string) : 0;
  const detalle_fallecidos = formData.get('detalle_fallecidos') as string | null;
  const ingresos_mensuales = formData.get('ingresos_mensuales') ? parseFloat(formData.get('ingresos_mensuales') as string) : null;
  const es_cabeza_familia = formData.get('es_cabeza_familia') === 'true' ? 1 : 0;
  const tiene_discapacidad = formData.get('tiene_discapacidad') === 'true' ? 1 : 0;

  if (!nombre_solicitante || !tipo_documento || !numero_documento || !telefono || !direccion_vivienda || !municipio || !departamento || !estado_vivienda) {
    return Response.json({ error: 'Faltan campos requeridos' }, { status: 400 });
  }

  const fotosUrls: string[] = [];
  const documentosUrls: string[] = [];

  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const fotoFiles = formData.getAll('fotos') as File[];
    for (const file of fotoFiles) {
      if (file && file.size > 0) {
        const blob = await put(`subsidios/fotos/${Date.now()}_${file.name}`, file, {
          access: 'public',
          addRandomSuffix: true,
        });
        fotosUrls.push(blob.url);
      }
    }

    const docFiles = formData.getAll('documentos') as File[];
    for (const file of docFiles) {
      if (file && file.size > 0) {
        const blob = await put(`subsidios/documentos/${Date.now()}_${file.name}`, file, {
          access: 'public',
          addRandomSuffix: true,
        });
        documentosUrls.push(blob.url);
      }
    }
  }

  const subsidio = await createSubsidio({
    nombre_solicitante, tipo_documento, numero_documento, telefono,
    email: email || null,
    direccion_vivienda, latitud_vivienda, longitud_vivienda,
    municipio, departamento,
    tipo_vivienda: tipo_vivienda || null,
    estado_vivienda,
    num_habitantes,
    num_familiares_fallecidos,
    detalle_fallecidos: detalle_fallecidos || null,
    ingresos_mensuales,
    es_cabeza_familia,
    tiene_discapacidad,
    fotos: fotosUrls.length > 0 ? JSON.stringify(fotosUrls) : null,
    documentos: documentosUrls.length > 0 ? JSON.stringify(documentosUrls) : null,
  });

  return Response.json({ data: subsidio }, { status: 201 });
}

export async function PATCH(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const id = searchParams.get('id');
  if (!id) {
    return Response.json({ error: 'Se requiere el ID del subsidio' }, { status: 400 });
  }

  const body = await request.json();
  const { estado, notas_internas } = body;
  if (!estado) {
    return Response.json({ error: 'Se requiere el nuevo estado' }, { status: 400 });
  }

  const subsidio = await updateSubsidioEstado(id, estado, notas_internas);
  if (!subsidio) {
    return Response.json({ error: 'Subsidio no encontrado' }, { status: 404 });
  }

  return Response.json({ data: subsidio });
}
