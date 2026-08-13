const DEEPSEEK_KEY = process.env.DEEPSEEK_API_KEY || "";

export async function analyzeEmergency(descripcion: string): Promise<{
  tipo: string;
  prioridad: string;
  ciudad?: string;
  personas_estimadas?: number;
  riesgo_estructural?: "alto" | "medio" | "bajo";
  necesita_evacuacion?: boolean;
  recursos_sugeridos?: string[];
  duplicado_probable?: boolean;
  resumen_ejecutivo?: string;
}> {
  const prompt = `Eres un sistema de triage de emergencia para el terremoto M7.4 en Colombia. Analiza este reporte y devuelve SOLO un JSON (sin texto adicional):

{
  "tipo": "categoria",
  "prioridad": "critica|alta|media|baja",
  "ciudad": "ciudad detectada o null",
  "personas_estimadas": numero o null,
  "riesgo_estructural": "alto|medio|bajo",
  "necesita_evacuacion": true/false,
  "recursos_sugeridos": ["recurso1", "recurso2"],
  "duplicado_probable": true/false,
  "resumen_ejecutivo": "1-2 frases para comando central"
}

CategorÃ­as: persona_atrapada, herido_grave, desaparecido, sin_refugio, sin_alimentos, sin_agua, necesita_medicamentos, incendio, derrumbe, inundacion, a_salvo, otro

Reporte: "${descripcion}"`;

  try {
    const res = await fetch("https://api.deepseek.com/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": `Bearer ${DEEPSEEK_KEY}` },
      body: JSON.stringify({ model: "deepseek-chat", messages: [{ role: "user", content: prompt }], max_tokens: 300, temperature: 0.1 }),
    });
    const data = await res.json();
    const text = data.choices?.[0]?.message?.content || "{}";
    return JSON.parse(text.replace(/```[a-z]*\n?/g, "").replace(/```/g, "").trim());
  } catch {
    return { tipo: "otro", prioridad: "alta" };
  }
}
