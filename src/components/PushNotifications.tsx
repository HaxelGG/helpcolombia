"use client";

import { useEffect, useState } from "react";

function urlBase64ToUint8Array(base64: string) {
  const padding = "=".repeat((4 - (base64.length % 4)) % 4);
  const b64 = (base64 + padding).replace(/-/g, "+").replace(/_/g, "/");
  const raw = atob(b64);
  const arr = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) arr[i] = raw.charCodeAt(i);
  return arr;
}

export default function PushNotifications() {
  const [supported, setSupported] = useState(false);

  useEffect(() => {
    if (!("Notification" in window) || !("serviceWorker" in navigator)) return;
    setSupported(true);

    if (Notification.permission === "granted") subscribeUser();
  }, []);

  async function subscribeUser() {
    try {
      const reg = await navigator.serviceWorker.ready;
      const vapidKey = "BOOG1WYOd7g_5CHGrIBvKwXWcORCCc4RW07qTli1aQ7fgk1UbuJwKr3aJcC8s76x1DVHkV0DrfJd8ewBU0YtU_o";
      const sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(vapidKey),
      });

      // Save subscription to server
      await fetch("/api/push", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subscription: sub.toJSON() }),
      });
    } catch (e) {
      console.log("Push subscription failed:", e);
    }
  }

  async function requestPermission() {
    const result = await Notification.requestPermission();
    if (result === "granted") subscribeUser();
  }

  if (!supported) return null;

  return (
    <button
      onClick={requestPermission}
      className="hidden"
      id="push-subscribe-btn"
    >
      Activar notificaciones
    </button>
  );
}
