/**
 * Conector externo MCP (Telegram Bot / Webhook) para alertas inmediatas
 * de incidencias patrimoniales de gravedad Alta o Urgente.
 */
export async function notifyHighSeverityIncident(incident, monument = null) {
  if (!incident || !['Alta', 'Urgente'].includes(incident.severity)) {
    return { sent: false, reason: 'severity_below_threshold' };
  }

  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!botToken || !chatId) {
    return { sent: false, reason: 'telegram_not_configured' };
  }

  const publicBase = (process.env.PUBLIC_API_URL || `http://localhost:${process.env.PORT || 18516}`).replace(/\/$/, '');
  const monumentName = monument?.title || incident.title || 'Zona Histórica de Coro';
  const photoLink = incident.photoUrl
    ? (incident.photoUrl.startsWith('http') ? incident.photoUrl : `${publicBase}${incident.photoUrl}`)
    : 'Sin fotografía adjunta';

  const lines = [
    `🚨 *ALERTA PATRIMONIAL (${incident.severity.toUpperCase()})*`,
    `🏛️ *Inmueble/Lugar:* ${monumentName}`,
    `⚠️ *Tipo de daño:* ${incident.damageType || 'Otro'}`,
    `📝 *Descripción:* ${incident.description}`,
    `📍 *GPS:* ${incident.gpsLocation?.lat}, ${incident.gpsLocation?.lng}`,
    `👤 *Reportante:* ${incident.reporterName} (${incident.reporterPhone})`,
    `📷 *Foto:* ${photoLink}`
  ];

  const response = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      chat_id: chatId,
      text: lines.join('\n'),
      parse_mode: 'Markdown'
    })
  });

  if (!response.ok) {
    const body = await response.text().catch(() => '');
    throw new Error(`Telegram API error ${response.status}: ${body}`);
  }

  return { sent: true };
}
