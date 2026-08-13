# 🇨🇴 Colombia Responde - Plataforma de Respuesta al Terremoto

**https://helpcolombia.site**

Plataforma open source de respuesta post-terremoto M7.4 (10 agosto 2026, epicentro San José del Palmar, Chocó, Colombia). Funciona **sin internet**, es instalable como app (PWA) y centraliza toda la información de emergencia.

## 🚨 Características Principales

### Offline-First (funciona SIN internet)
- **Muro de Supervivencia**: reportar emergencias con GPS sin conexión
- Datos embebidos en la app (no requiere servidor para consultar)
- Cola de sincronización: mensajes se envían automáticamente al recuperar conexión
- PWA instalable en Android y iPhone

### Módulos de Emergencia
| Módulo | Descripción |
|--------|-------------|
| 🆘 Muro | Emergencias offline con GPS, voz, SMS, QR relay |
| 📢 SOS | Reportar emergencias con foto y geolocalización |
| ❤️ Urgencias | Casos críticos con prioridad |
| 🔎 Desaparecidos | Registro con foto y "Marcar Encontrado" |
| 👨‍👩‍👧 Reunificación | "Busco a alguien" / "Estoy a salvo" con auto-matching |
| 🦺 Rescatistas | Registro de personal de rescate |
| 📦 Centros Acopio | Donaciones por ciudad |
| 🏠 Albergues | Refugios temporales |
| 📊 Sondeo | Cuantificación de daños materiales para el gobierno |
| 💬 Comunidad | Chat en vivo por ciudad + zonas sin atender |
| 🎯 Comando | Panel de control unificado con despacho a rescatistas |

### Inteligencia Artificial (DeepSeek)
- 🤖 Chatbot humanitario empático
- 📋 Triage automático de emergencias
- 📰 Clasificación de noticias (36 fuentes)

### Datos Oficiales
- Cifras del gobierno (UNGRD, Medicina Legal, Presidencia)
- Feed de noticias automático cada 5 minutos
- 36 fuentes: prensa nacional, regional, alcaldías, gobernaciones

## 🛠️ Stack Tecnológico

- **Frontend**: Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4
- **Animaciones**: Framer Motion
- **Base de Datos**: Neon PostgreSQL (serverless)
- **Almacenamiento**: Vercel Blob
- **IA**: DeepSeek API
- **Offline**: Service Worker + IndexedDB (Dexie)
- **Push**: Web Push API
- **Mapas**: Leaflet + OpenStreetMap
- **Deploy**: Vercel

## 🚀 Instalación

```bash
# 1. Clonar
git clone https://github.com/tu-usuario/colombia-responde.git
cd colombia-responde

# 2. Instalar dependencias
npm install

# 3. Configurar variables de entorno
cp .env.example .env.local
# Editar .env.local con tus credenciales

# 4. Ejecutar migración SQL
# Ejecutar el contenido de migration.sql en tu base de datos Neon

# 5. Desarrollar
npm run dev

# 6. Build y deploy
npm run build
vercel deploy --prod
```

## 🔧 Variables de Entorno

| Variable | Descripción |
|----------|-------------|
| `DATABASE_URL` | Conexión a Neon PostgreSQL |
| `BLOB_READ_WRITE_TOKEN` | Token de Vercel Blob (fotos) |
| `DEEPSEEK_API_KEY` | API key de DeepSeek (IA) |

## 📡 API Pública

20+ endpoints documentados en `/api-docs`. Incluyen:
- Emergencias, urgencias, rescatistas, centros, albergues
- Desaparecidos, reunificación, sondeo de daños
- Muro de supervivencia, chat comunitario, zonas
- Cifras oficiales, noticias, matching geográfico
- Exportación CSV para gobierno

## 🤝 Contribuir

Este es un proyecto humanitario. Tu contribución puede salvar vidas.

### Cómo ayudar
1. **Reporta bugs** en Issues
2. **Mejora el código** con Pull Requests
3. **Traduce** a lenguas indígenas (Emberá, Wounaan)
4. **Añade fuentes** de datos confiables
5. **Difunde** la plataforma

### Guías de contribución
- Todo el código está en español
- Mantén el enfoque mobile-first
- Prioriza: fiabilidad > offline > simplicidad > velocidad > diseño
- Nunca comprometas datos sensibles (API keys van en variables de entorno)

## 📋 Roadmap

- [ ] Integración WhatsApp Business Cloud API
- [ ] Traducción a lenguas indígenas
- [ ] Mapa de calor mejorado con clusters dinámicos
- [ ] Escalamiento automático de emergencias no atendidas
- [ ] Tests automatizados
- [ ] Interoperabilidad con desaparecidos.co

## ⚠️ Aviso

Esta plataforma es una herramienta ciudadana complementaria. NO reemplaza las líneas oficiales de emergencia. En caso de emergencia llama al **123**.

## 📄 Licencia

MIT License - uso libre para fines humanitarios.

---

**Creado con ❤️ para Colombia durante la emergencia del terremoto M7.4 de agosto 2026.**
