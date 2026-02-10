/* ──────────────────────────────────────────────
   Mock Email Sender
   ────────────────────────────────────────────── */

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

export interface InviteEmailParams {
  to: string;
  guestName: string;
  showName: string;
  date: string;
  time: string;
  hostName: string;
  message?: string;
}

export async function sendInviteEmail(
  params: InviteEmailParams,
): Promise<{ success: boolean; messageId: string }> {
  console.log('[EMAIL] Sending invite to', escapeHtml(params.to));
  console.log('[EMAIL] Guest:', escapeHtml(params.guestName));
  console.log('[EMAIL] Show:', escapeHtml(params.showName));
  console.log('[EMAIL] Date:', escapeHtml(params.date), 'Time:', escapeHtml(params.time));
  console.log('[EMAIL] Host:', escapeHtml(params.hostName));

  if (params.message) {
    console.log('[EMAIL] Message:', escapeHtml(params.message));
  }

  // Simulate network delay
  await new Promise((resolve) => setTimeout(resolve, 200));

  return { success: true, messageId: `msg_${Date.now()}` };
}
