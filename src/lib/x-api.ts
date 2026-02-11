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

export interface DMMessage {
  id: string;
  fromHandle: string;
  toHandle: string;
  content: string;
  sentAt: Date;
  read: boolean;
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

/**
 * Get DM history between two accounts (mock).
 * Returns an empty messages array for now.
 */
export async function getDMHistory(
  fromAccountId: string,
  toHandle: string,
  limit: number = 20,
): Promise<{ messages: DMMessage[] }> {
  // Simulate network delay
  await new Promise((resolve) => setTimeout(resolve, 100));

  console.log(
    `[X DM History] ${fromAccountId} <-> @${toHandle} (limit: ${limit})`,
  );

  return { messages: [] };
}

/**
 * Get follower count for an X handle (mock).
 * Returns a random mock number.
 */
export async function getFollowerCount(handle: string): Promise<number> {
  // Simulate network delay
  await new Promise((resolve) => setTimeout(resolve, 100));

  // Return a deterministic-ish random number based on handle
  let hash = 0;
  for (let i = 0; i < handle.length; i++) {
    hash = handle.charCodeAt(i) + ((hash << 5) - hash);
  }
  return Math.abs(hash) % 1_000_000;
}

/**
 * Batch look up multiple X users by handle (mock).
 * Returns a mock XUser array.
 */
export async function batchLookupUsers(
  handles: string[],
): Promise<XUser[]> {
  // Simulate network delay
  await new Promise((resolve) => setTimeout(resolve, 200));

  return handles.map((handle) => ({
    id: `x_${handle}_${Date.now()}`,
    handle: encodeURIComponent(handle),
    displayName: handle,
    followerCount: Math.floor(Math.random() * 500_000),
    verified: Math.random() > 0.5,
  }));
}
