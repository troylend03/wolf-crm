import type { Guest } from "@/db/schema";
import type { GuestScore } from "@/types";

interface ScoringContext {
  showCategoryTags?: string[];
}

export function scoreGuest(
  guest: Guest,
  context: ScoringContext = {}
): GuestScore {
  // Category match: +30 points
  const categoryMatch =
    context.showCategoryTags &&
    guest.categoryTags?.some((tag) => context.showCategoryTags!.includes(tag))
      ? 30
      : 0;

  // Quality score normalized to 0-25
  const qualityPoints = ((guest.qualityScore ?? 5) / 10) * 25;

  // Recency: longer since last appearance = higher score, capped at 90 days
  let recencyPoints = 20; // default max if never appeared
  if (guest.lastAppearanceDate) {
    const daysSince = Math.floor(
      (Date.now() - new Date(guest.lastAppearanceDate).getTime()) / 86400000
    );
    recencyPoints = Math.min(daysSince / 90, 1) * 20;
  }

  // Response rate: 0-1 scaled to 0-15
  const responsePoints = (guest.responseRate ?? 0) * 15;

  // Follower count tiers
  const followers = guest.followerCount ?? 0;
  const followerPoints =
    followers > 100000 ? 10 : followers > 10000 ? 7 : followers > 1000 ? 5 : 2;

  const totalScore = Math.round(
    categoryMatch + qualityPoints + recencyPoints + responsePoints + followerPoints
  );

  return {
    guestId: guest.id,
    totalScore,
    categoryMatch,
    qualityPoints: Math.round(qualityPoints),
    recencyPoints: Math.round(recencyPoints),
    responsePoints: Math.round(responsePoints),
    followerPoints,
  };
}

export function rankGuests(
  guests: Guest[],
  context: ScoringContext = {}
): (Guest & { score: GuestScore })[] {
  return guests
    .map((guest) => ({
      ...guest,
      score: scoreGuest(guest, context),
    }))
    .sort((a, b) => b.score.totalScore - a.score.totalScore);
}
