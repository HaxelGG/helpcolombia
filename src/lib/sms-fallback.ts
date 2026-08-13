export function sendEmergencyBySMS(phone: string, message: string) {
  const body = encodeURIComponent(message);
  window.open(`sms:${phone}?body=${body}`, "_blank");
}

export function generateSMSMessage(data: {
  tipo: string;
  lat?: number;
  lng?: number;
  mensaje?: string;
  personas?: number;
  heridos?: number;
}): string {
  let msg = "EMERGENCIA Colombia Responde - ";
  msg += `Tipo: ${data.tipo}. `;
  if (data.mensaje) msg += `${data.mensaje}. `;
  if (data.personas) msg += `${data.personas} personas. `;
  if (data.heridos) msg += `${data.heridos} heridos. `;
  if (data.lat && data.lng) msg += `Ubicacion: https://maps.google.com/?q=${data.lat},${data.lng}`;
  return msg;
}
