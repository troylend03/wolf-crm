/* ──────────────────────────────────────────────
   Guest Suggestion Scoring
   ────────────────────────────────────────────── */

export interface ScoringInput {
  categoryTags?: string[];
  qualityScore?: number;
  lastAppearanceDate?: string | null;
  responseRate?: number;
  followerCount?: number;
}

/**
 * Score a guest for a given show based on multiple weighted factors.
 *
 * Breakdown (max 100):
 *  - Category match:  up to 30 pts
 *  - Quality score:   up to 25 pts
 *  - Recency:         up to 20 pts (decays over time)
 *  - Response rate:   up to 15 pts
 *  - Follower count:  up to 10 pts
 */
export function scoreGuest(
  guest: ScoringInput,
  showTags: string[] = [],
): number {
  const guestTags = guest.categoryTags || [];
  const overlap = guestTags.filter((t) => showTags.includes(t)).length;
  const maxTags = Math.max(guestTags.length, showTags.length, 1);
  const categoryMatch = (overlap / maxTags) * 30;

  const quality = Math.min(((guest.qualityScore || 0) / 10) * 25, 25);

  let recency = 20;
  if (guest.lastAppearanceDate) {
    const days = Math.floor(
      (Date.now() - new Date(guest.lastAppearanceDate).getTime()) / 86_400_000,
    );
    recency = Math.max(0, 20 - days * 0.15);
  }

  const responseRate =
    Math.min(Math.max(guest.responseRate || 0, 0), 1) * 15;

  const followers = Math.min(
    ((guest.followerCount || 0) / 1_000_000) * 10,
    10,
  );

  return Math.round(
    Math.min(categoryMatch + quality + recency + responseRate + followers, 100),
  );
}
