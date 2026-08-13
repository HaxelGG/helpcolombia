# Convertir la PWA en APK Android

## Opción Rápida: PWABuilder (2 minutos)

1. Ve a https://www.pwabuilder.com
2. Pega la URL: https://helpcolombia.site
3. Haz clic en "Start"
4. En la sección Android, haz clic en "Package for Stores"
5. Descarga el APK generado
6. Comparte el APK por WhatsApp para instalación directa

## Opción Manual: Bubblewrap (para desarrolladores)

```bash
npm install -g @bubblewrap/cli
bubblewrap init --manifest https://helpcolombia.site/manifest.json
bubblewrap build
```

## Distribución del APK

- WhatsApp: envía el APK directo (Android permite instalación de APKs con permiso)
- Telegram: sube el APK a un canal
- Sitios de descarga: MediaFire, Google Drive

## Notas

- El APK usa Trusted Web Activity (TWA) que abre la PWA en pantalla completa
- Actualizaciones: automáticas (la PWA se actualiza sola desde el servidor)
- No requiere Play Store
