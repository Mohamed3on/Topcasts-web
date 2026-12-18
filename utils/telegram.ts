// Alerts go to the on-call assistant on the box (the BJJ watcher's /tell, which it reads; secrets ONCALL_URL and ONCALL_KEY), which
// tells Mohamed what they mean. Without those secrets, straight to Telegram as before.
// Callers don't await it, and a Worker cancels a request's fetches once it has answered: inside a request it is held open with
// the Worker's waitUntil (no alert reached the box since the move, 2026-12-18). Read from OpenNext's per-request context by its
// symbol, not next/server's after(): client components import this module too (through app/api/episode/utils.ts).
export function sendTelegramAlert(message: string) {
  const sent = send(message);
  const context = (globalThis as { [k: symbol]: { ctx?: { waitUntil(p: Promise<unknown>): void } } | undefined })[
    Symbol.for('__cloudflare-context__')
  ];

  context?.ctx?.waitUntil(sent);

  return sent;
}

async function send(message: string) {
  const { ONCALL_URL, ONCALL_KEY, TELEGRAM_BOT_TOKEN: botToken, TELEGRAM_CHAT_ID: chatId } = process.env;

  try {
    if (ONCALL_URL && ONCALL_KEY) {
      await fetch(ONCALL_URL, { method: 'POST', headers: { 'x-crawl-key': ONCALL_KEY }, body: `TopCasts: ${message}` });
      return;
    }

    if (!botToken || !chatId) return;

    await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text: message }),
    });
  } catch {
    // Best-effort — don't let alert failures break the request
  }
}
