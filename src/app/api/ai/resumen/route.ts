import { type NextRequest } from 'next/server';

const DEEPSEEK_KEY = process.env.DEEPSEEK_API_KEY || "";

export async function POST(request: NextRequest) {
  const { datos } = await request.json();
  if (!datos) return Response.json({ error: 'Datos requeridos' }, { status: 400 });

  const prompt = `Genera un resumen ejecutivo de situaciÃ³n de emergencia para autoridades con estos datos del terremoto en Colombia (M7.4, 10 agosto 2026). SÃ© conciso, profesional, orientado a acciÃ³n. MÃ¡ximo 4 pÃ¡rrafos. Usa viÃ±etas para puntos clave. En espaÃ±ol.

${JSON.stringify(datos, null, 2)}`;

  try {
    const res = await fetch("https://api.deepseek.com/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": `Bearer ${DEEPSEEK_KEY}` },
      body: JSON.stringify({ model: "deepseek-chat", messages: [{ role: "user", content: prompt }], max_tokens: 500, temperature: 0.3 }),
    });
    const data = await res.json();
    return Response.json({ resumen: data.choices?.[0]?.message?.content || "No se pudo generar el resumen." });
  } catch {
    return Response.json({ resumen: "No se pudo generar el resumen en este momento. Consulte los datos directamente en la plataforma." });
  }
}
