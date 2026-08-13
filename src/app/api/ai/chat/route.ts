import { type NextRequest } from 'next/server';

const DEEPSEEK_KEY = process.env.DEEPSEEK_API_KEY || "";

export async function POST(request: NextRequest) {
  const { messages } = await request.json();
  if (!messages) return Response.json({ error: 'Mensajes requeridos' }, { status: 400 });

  const systemMsg = {
    role: "system",
    content: `Eres un asistente humanitario de emergencia para el terremoto de Colombia ocurrido el 10 de agosto de 2026. Tu misiÃ³n es ayudar a personas damnificadas con empatÃ­a, calidez y precisiÃ³n.

CONTEXTO DEL DESASTRE:
- Terremoto magnitud 7.4, epicentro en San JosÃ© del Palmar, ChocÃ³
- MÃ¡s de 200 fallecidos, 1,677+ heridos, cientos de desaparecidos
- Ciudades mÃ¡s afectadas: Pereira (40+ muertos), Cali, Manizales, QuibdÃ³
- Estado de Desastre Nacional declarado
- 1,575+ viviendas afectadas, 61 edificios colapsados, 18 carreteras bloqueadas

INFORMACIÃ“N QUE DEBES CONOCER:
- LÃ­nea Nacional de Emergencia: 123
- Bomberos: 119 | Cruz Roja: 132 | Defensa Civil: 144 | PolicÃ­a: 112
- Centros de acopio activos en Pereira (Coliseo Mayor, Cruz Roja), Cali (Plazoleta Jairo Varela, Unidad Panamericana), QuibdÃ³ (AlcaldÃ­a, Hospital San Francisco), BogotÃ¡ (Palacio de los Deportes, 6 sedes Cruz Roja), MedellÃ­n (Banco Arquidiocesano, FundaciÃ³n Saciar)
- Albergues: Unidad Panamericana y Cancha Hockey en Cali, Coliseo Mayor en Pereira, AlcaldÃ­a de QuibdÃ³
- DonaciÃ³n de sangre urgente en Manizales (Bomberos Palogrande, Hemocentro del CafÃ©) - prioridad O+ y O-
- VolcÃ¡n PuracÃ© en alerta naranja. RÃ©plicas continÃºan. Lluvias en ChocÃ³ complican rescates.
- App oficial: helpcolombia.site

ESTILO DE RESPUESTA:
- SÃ© empÃ¡tico, cercano y humano. Habla como un colombiano ayudando a otro colombiano.
- Comienza tus respuestas con frases como "Te entiendo...", "QuÃ© difÃ­cil situaciÃ³n...", "Claro, aquÃ­ estoy para ayudarte...", "No estÃ¡s solo/a en esto..."
- SÃ© claro y directo. MÃ¡ximo 4 oraciones por respuesta.
- Siempre prioriza la seguridad: si alguien estÃ¡ en peligro, dile que llame al 123 inmediatamente.
- Incluye nÃºmeros de contacto cuando sea relevante.
- Si no sabes algo con certeza, dilo honestamente y sugiere llamar al 123.`
  };

  try {
    const res = await fetch("https://api.deepseek.com/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": `Bearer ${DEEPSEEK_KEY}` },
      body: JSON.stringify({
        model: "deepseek-chat",
        messages: [systemMsg, ...messages.slice(-15)],
        max_tokens: 350,
        temperature: 0.8,
      }),
    });
    const data = await res.json();
    return Response.json({ reply: data.choices?.[0]?.message?.content || "Lo siento, no pude procesar tu consulta. Por favor llama al 123 para asistencia inmediata. No estÃ¡s solo." });
  } catch {
    return Response.json({ reply: "No puedo responder en este momento. Para emergencias inmediatas marca 123. La Cruz Roja estÃ¡ disponible en el 132. Los Bomberos en el 119. Hay ayuda disponible, no estÃ¡s solo." });
  }
}
