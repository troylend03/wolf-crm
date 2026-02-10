/* ──────────────────────────────────────────────
   Mock X / Twitter API
   ────────────────────────────────────────────── */

export interface XUser {
  id: string;
  handle: string;
  displayName: string;
  followerCount: number;
  verified: boolean;
}

export interface DMResult {
  success: boolean;
  messageId: string;
}

/**
 * Look up an X / Twitter user by handle.
 * Returns `null` if the handle format is invalid.
 */
export async function lookupXUser(handle: string): Promise<XUser | null> {
  if (!/^[a-zA-Z0-9_]{1,15}$/.test(handle)) return null;

  // Simulate network delay
  await new Promise((resolve) => setTimeout(resolve, 150));

  return {
    id: `x_${Date.now()}`,
    handle: encodeURIComponent(handle),
    displayName: handle,
    followerCount: Math.floor(Math.random() * 500_000),
    verified: Math.random() > 0.5,
  };
}

/**
 * Send a DM from a connected X account to a target handle.
 */
export async function sendDM(
  fromAccountId: string,
  toHandle: string,
  message: string,
): Promise<DMResult> {
  console.log(
    `[X DM] ${fromAccountId} -> @${toHandle}: ${message.slice(0, 50)}...`,
  );

  // Simulate network delay
  await new Promise((resolve) => setTimeout(resolve, 200));

  return { success: true, messageId: `dm_${Date.now()}` };
}
