// Alerts go to the on-call assistant on the box (the BJJ watcher's /tell, which it reads; secrets ONCALL_URL and ONCALL_KEY), which
// tells Mohamed what they mean. Without those secrets, straight to Telegram as before.
export async function sendTelegramAlert(message: string) {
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
