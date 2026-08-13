import { type NextRequest } from 'next/server';
import { neon } from '@neondatabase/serverless';

const DEEPSEEK_KEY = process.env.DEEPSEEK_API_KEY || "";

function db() {
  const cs = process.env.DATABASE_URL;
  if (!cs) throw new Error('DATABASE_URL not set');
  return neon(cs);
}

const NEWS_SOURCES = [
  // NACIONALES
  { name: "El Tiempo", url: "https://www.eltiempo.com/noticias/terremoto-colombia" },
  { name: "Semana", url: "https://www.semana.com/nacion/terremoto-colombia" },
  { name: "Infobae", url: "https://www.infobae.com/colombia/" },
  { name: "El Espectador", url: "https://www.elespectador.com/colombia/" },
  { name: "Caracol Radio", url: "https://caracol.com.co/tag/terremoto/a/" },
  { name: "RCN Radio", url: "https://www.rcnradio.com/colombia" },
  { name: "Blu Radio", url: "https://www.bluradio.com/colombia" },
  { name: "El Colombiano", url: "https://www.elcolombiano.com/colombia" },
  { name: "W Radio", url: "https://www.wradio.com.co/noticias/colombia/" },
  { name: "Pulzo", url: "https://www.pulzo.com/nacion" },
  { name: "RTVC Noticias", url: "https://www.rtvcnoticias.com/actualidad" },
  { name: "Cable Noticias", url: "https://www.cablenoticias.com/noticias" },
  { name: "Forbes Colombia", url: "https://forbes.co/2026/08/11/actualidad/" },
  { name: "France 24", url: "https://www.france24.com/es/am%C3%A9rica-latina/" },
  { name: "BBC Mundo", url: "https://www.bbc.com/mundo/topics/c7zp57yyz25t" },

  // GOOGLE NEWS AGREGADOR
  { name: "Google News", url: "https://news.google.com/rss/search?q=terremoto+Colombia+2026&hl=es-419&gl=CO&ceid=CO:es-419" },

  // REGIONALES - PEREIRA / RISARALDA (40+ muertos, la mÃ¡s afectada)
  { name: "El Diario (Pereira)", url: "https://www.eldiario.com.co/" },
  { name: "Caracol Pereira", url: "https://caracol.com.co/emisora/pereira/" },

  // REGIONALES - CALI / VALLE
  { name: "El PaÃ­s (Cali)", url: "https://www.elpais.com.co/ultimo-momento/" },
  { name: "Noticiero 90 Minutos", url: "https://90minutos.co/" },
  { name: "AlcaldÃ­a de Cali", url: "https://www.cali.gov.co/publicaciones/noticias/?tema=2" },

  // REGIONALES - CHOCÃ“ / QUIBDÃ“
  { name: "ChocÃ³ 7 DÃ­as", url: "https://choco7dias.com/" },
  { name: "GobernaciÃ³n ChocÃ³", url: "https://www.choco.gov.co/noticias" },

  // REGIONALES - MANIZALES / CALDAS
  { name: "La Patria (Manizales)", url: "https://www.lapatria.com/" },
  { name: "AlcaldÃ­a de Manizales", url: "https://manizales.gov.co/noticias/" },

  // GOBIERNO
  { name: "UNGRD", url: "https://portal.gestiondelriesgo.gov.co/" },
  { name: "Presidencia", url: "https://petro.presidencia.gov.co/prensa/" },
  { name: "SGC Colombia", url: "https://www.sgc.gov.co/noticias" },

  // FUENTES OFICIALES DE REGISTRO (Medicina Legal, desaparecidos, Cruz Roja)
  { name: "Medicina Legal", url: "https://www.medicinalegal.gov.co/" },
  { name: "Cruz Roja Colombia", url: "https://www.cruzrojacolombiana.org/" },
  { name: "Defensa Civil", url: "https://www.defensacivil.gov.co/" },

  // PLATAFORMAS CIUDADANAS DE DESAPARECIDOS
  { name: "desaparecidos.co", url: "https://desaparecidos.co/" },
  { name: "Colombia Te Busca", url: "https://colombiatebusca.com/" },

  // GOOGLE NEWS ESPECÃFICOS
  { name: "Google News Desaparecidos", url: "https://news.google.com/rss/search?q=desaparecidos+terremoto+Colombia&hl=es-419&gl=CO&ceid=CO:es-419" },
  { name: "Google News Rescates", url: "https://news.google.com/rss/search?q=rescate+atrapados+terremoto+Colombia&hl=es-419&gl=CO&ceid=CO:es-419" },
  { name: "Google News Ayudas", url: "https://news.google.com/rss/search?q=ayuda+humanitaria+donaciones+terremoto+Colombia&hl=es-419&gl=CO&ceid=CO:es-419" },
];

async function fetchRSS(url: string): Promise<{ title: string; snippet: string; source: string; url: string }[]> {
  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': 'ColombiaResponde/1.0', 'Accept': 'application/xml,application/rss+xml,text/xml' },
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) return [];
    const text = await res.text();
    const items: { title: string; snippet: string; source: string; url: string }[] = [];
    const itemRegex = /<item>[\s\S]*?<title>(.*?)<\/title>[\s\S]*?<link>(.*?)<\/link>[\s\S]*?<description>(.*?)<\/description>[\s\S]*?<\/item>/gi;
    let match;
    while ((match = itemRegex.exec(text)) !== null && items.length < 10) {
      items.push({ title: match[1].replace(/<[^>]+>/g, '').trim(), snippet: match[3].replace(/<[^>]+>/g, '').trim().slice(0, 150), source: "Google News", url: match[2].trim() });
    }
    return items;
  } catch { return []; }
}

async function fetchHTML(url: string, sourceName: string): Promise<{ title: string; snippet: string; source: string; url: string }[]> {
  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': 'ColombiaResponde/1.0 (Emergency Response Bot)' },
      signal: AbortSignal.timeout(7000),
    });
    if (!res.ok) return [];
    const html = await res.text();
    const items: { title: string; snippet: string; source: string; url: string }[] = [];
    const keywords = /(terremoto|sismo|temblor|rÃ©plica|damnificado|rescate|albergue|acopio|ayuda|desaparecido|herido|fallecido|vÃ­ctima|colaps|derrumb|emergencia|donaciÃ³n|sangre|voluntario|reconstrucciÃ³n)/i;

    // Method 1: <article> tags
    const articleRegex = /<article[^>]*>[\s\S]*?<\/article>/gi;
    let artMatch;
    while ((artMatch = articleRegex.exec(html)) !== null && items.length < 8) {
      const block = artMatch[0];
      const linkM = block.match(/<a[^>]*href=["']([^"']+)["'][^>]*>/i);
      const titleM = block.match(/<h[2-4][^>]*>(.*?)<\/h[2-4]>/i);
      if (linkM && titleM) {
        const title = titleM[1].replace(/<[^>]+>/g, '').trim();
        if (title.length > 15 && keywords.test(title)) {
          const u = linkM[1].startsWith('http') ? linkM[1] : (url + linkM[1]);
          items.push({ title, snippet: title, source: sourceName, url: u });
        }
      }
    }

    // Method 2: look for any links with earthquake-related text
    const linkRegex = /<a[^>]*href=["'](\/[^"']+|[^"']+\.html?[^"']*)["'][^>]*>([\s\S]*?)<\/a>/gi;
    let linkMatch;
    while ((linkMatch = linkRegex.exec(html)) !== null && items.length < 10) {
      const text = linkMatch[2].replace(/<[^>]+>/g, '').trim();
      if (text.length > 20 && text.length < 200 && keywords.test(text)) {
        const u = linkMatch[1].startsWith('http') ? linkMatch[1] : (url + linkMatch[1]);
        const exists = items.find(i => i.url === u);
        if (!exists) items.push({ title: text.slice(0, 120), snippet: text, source: sourceName, url: u });
      }
    }

    return items;
  } catch { return []; }
}

async function fetchLatestNews() {
  const allItems: { title: string; snippet: string; source: string; url: string }[] = [];

  const promises = NEWS_SOURCES.map(async (source) => {
    if (source.url.includes('google.com/rss')) {
      const rss = await fetchRSS(source.url);
      rss.forEach(r => { r.source = source.name; });
      return rss;
    }
    return fetchHTML(source.url, source.name);
  });

  const results = await Promise.allSettled(promises);
  for (const r of results) {
    if (r.status === 'fulfilled') allItems.push(...r.value);
  }

  // Deduplicate by URL
  const seen = new Set<string>();
  return allItems.filter(item => {
    if (seen.has(item.url)) return false;
    seen.add(item.url);
    return item.title.length > 10;
  }).slice(0, 30);
}

async function classifyWithAI(items: { title: string; snippet: string; source: string; url: string }[]) {
  if (items.length === 0) return [];

  // Process in batches of 8 for reliability
  const batch = items.slice(0, 8);
  const text = batch.map((t, i) => `[${i}] ${t.title}`).join('\n');
  const prompt = `Clasifica estos titulares del terremoto Colombia M7.4 (10 ago 2026). Devuelve SOLO JSON array sin texto extra:

[{"index":0,"tipo":"categoria","ciudad":"ciudad","prioridad":"nivel","resumen":"breve"}]

Tipos: rescate|heridos|desaparecidos|insumos|albergue|acopio|alerta|infraestructura|solidaridad|gobierno|otro
Ciudades: Pereira|Cali|QuibdÃ³|San JosÃ© del Palmar|Manizales|Armenia|BogotÃ¡|MedellÃ­n|Barranquilla|ChocÃ³|Nacional
Prioridades: critica|alta|media|informativa

${text}`;

  try {
    const res = await fetch("https://api.deepseek.com/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": `Bearer ${DEEPSEEK_KEY}` },
      body: JSON.stringify({ model: "deepseek-chat", messages: [{ role: "user", content: prompt }], max_tokens: 500, temperature: 0 }),
      signal: AbortSignal.timeout(15000),
    });
    
    if (!res.ok) {
      console.error(`DeepSeek API error: ${res.status}`);
      return [];
    }

    const data = await res.json();
    const content = data.choices?.[0]?.message?.content || '';
    const clean = content.replace(/```[a-z]*\n?/g, '').replace(/```/g, '').trim();
    
    if (!clean.startsWith('[')) {
      console.error('Invalid JSON response:', clean.slice(0, 100));
      return [];
    }

    const parsed = JSON.parse(clean);
    // Map indices back to original items
    return parsed.map((p: any) => ({ ...p, index: batch.findIndex((b, i) => i === p.index) >= 0 ? p.index : -1 })).filter((p: any) => p.index >= 0);
  } catch (e) {
    console.error('Classification failed:', e instanceof Error ? e.message : e);
    return [];
  }
}

export async function GET(_request: NextRequest) {
  const sql = db();
  const results = { scraped: 0, classified: 0, inserted: 0, emergencies: 0 };

  try {
    await sql`ALTER TABLE emergencies ADD COLUMN IF NOT EXISTS verificado_por TEXT`;
    await sql`ALTER TABLE emergencies ADD COLUMN IF NOT EXISTS fuente TEXT`;
    await sql`ALTER TABLE emergencies ADD COLUMN IF NOT EXISTS foto_url TEXT`;
    await sql`ALTER TABLE emergencies ADD COLUMN IF NOT EXISTS ciudad TEXT`;

    await sql`
      CREATE TABLE IF NOT EXISTS noticias (
        id TEXT PRIMARY KEY,
        titulo TEXT NOT NULL,
        tipo TEXT,
        ciudad TEXT,
        prioridad TEXT DEFAULT 'informativa',
        fuente TEXT,
        url TEXT,
        resumen TEXT,
        procesado INTEGER DEFAULT 1,
        created_at TIMESTAMPTZ DEFAULT NOW()
      )
    `;

    const news = await fetchLatestNews();
    results.scraped = news.length;

    const classified = await classifyWithAI(news);
    results.classified = classified.length;

    for (const item of classified) {
      const original = news[item.index];
      if (!original) continue;

      const existing = await sql`SELECT id FROM noticias WHERE url = ${original.url}`;
      if (existing.length > 0) continue;

      const id = crypto.randomUUID();
      await sql`INSERT INTO noticias (id, titulo, tipo, ciudad, prioridad, fuente, url, resumen) VALUES (${id}, ${original.title}, ${item.tipo || 'otro'}, ${item.ciudad || 'Nacional'}, ${item.prioridad || 'informativa'}, ${original.source}, ${original.url}, ${item.resumen || original.snippet})`;
      results.inserted++;

      // ROUTING INTELIGENTE: clasificar en la tabla correcta segÃºn el tipo
      const ciudad = item.ciudad || 'Nacional';
      const resumen = item.resumen || original.title;
      const fuente = original.source;

      // 1. Personas atrapadas / rescates â†’ urgent_needs + PUSH NOTIFICATION
      if (item.tipo === 'rescate' || item.tipo === 'heridos' || item.tipo === 'desaparecidos') {
        const eid = crypto.randomUUID();
        const tipoUrgencia = item.tipo === 'rescate' ? 'persona_atrapada' : item.tipo === 'heridos' ? 'herido_grave' : 'desaparecido';
        await sql`INSERT INTO urgent_needs (id, tipo, descripcion, nombre_contacto, telefono_contacto, ciudad, estado, prioridad) VALUES (${eid}, ${tipoUrgencia}, ${resumen}, ${'Sistema AutomÃ¡tico (' + fuente + ')'}, '123', ${ciudad}, 'pendiente', ${item.prioridad || 'alta'})`;
        results.emergencies++;

        // Enviar push a suscriptores
        if (item.prioridad === 'critica') {
          try {
            const subs = await sql`SELECT subscription FROM push_subscriptions LIMIT 100`;
            const webpush = await import('web-push');
            webpush.setVapidDetails(
              'mailto:help@helpcolombia.site',
              'BOOG1WYOd7g_5CHGrIBvKwXWcORCCc4RW07qTli1aQ7fgk1UbuJwKr3aJcC8s76x1DVHkV0DrfJd8ewBU0YtU_o',
              process.env.VAPID_PRIVATE_KEY || ''
            );
            for (const s of subs) {
              try {
                await webpush.sendNotification(JSON.parse(s.subscription), JSON.stringify({
                  title: 'ðŸš¨ EMERGENCIA CRÃTICA - ' + ciudad,
                  body: resumen.slice(0, 100),
                  icon: '/icons/icon-192.png',
                  url: '/urgencias',
                })).catch(() => {});
              } catch {}
            }
          } catch {}
        }
      }

      // 2. Acopio/ayudas â†’ centros_acopio si viene de fuentes oficiales
      if (item.tipo === 'acopio' || item.tipo === 'insumos') {
        const cid = crypto.randomUUID();
        await sql`INSERT INTO centros_acopio (id, nombre, direccion, latitud, longitud, telefono, horario, necesidades, capacidad, estado) VALUES (${cid}, ${'Centro reportado: ' + resumen.slice(0, 80)}, ${ciudad}, 4.5709, -74.2973, null, null, ${JSON.stringify([resumen.slice(0, 60)])}, null, 'activo')`;
      }

      // 3. Alertas de infraestructura â†’ alertas
      if (item.tipo === 'infraestructura' || item.tipo === 'alerta') {
        const aid = crypto.randomUUID();
        await sql`INSERT INTO alertas (id, tipo, titulo, descripcion, fuente, nivel, latitud, longitud) VALUES (${aid}, 'infraestructura', ${original.title.slice(0, 100)}, ${resumen}, ${fuente}, ${item.prioridad === 'critica' ? 'roja' : 'naranja'}, 4.5709, -74.2973)`;
      }
    }

    // Fallback: if AI classification failed, insert news without classification
    if (classified.length === 0 && news.length > 0) {
      for (const item of news.slice(0, 30)) {
        const existing = await sql`SELECT id FROM noticias WHERE url = ${item.url}`;
        if (existing.length > 0) continue;
        const id = crypto.randomUUID();
        await sql`INSERT INTO noticias (id, titulo, tipo, ciudad, prioridad, fuente, url, resumen) VALUES (${id}, ${item.title}, 'otro', 'Nacional', 'informativa', ${item.source}, ${item.url}, ${item.snippet})`;
        results.inserted++;
      }
    }

    return Response.json({ ok: true, ...results, at: new Date().toISOString() });
  } catch (e: unknown) {
    return Response.json({ ok: false, error: e instanceof Error ? e.message : 'Unknown' });
  }
}
