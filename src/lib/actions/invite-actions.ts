'use server';

import { db } from '@/db';
import {
  invites,
  guests,
  shows,
  contentBlocks,
  appearances,
  users,
  interactions,
} from '@/db/schema';
import { and, desc, eq, gte, inArray, lte } from 'drizzle-orm';
import { getCurrentUser } from '@/lib/auth-helpers';
import { sendDM } from '@/lib/x-api';

export type EcosystemName = 'Wolf Crypto' | 'Wolf Bitcoin' | 'Wolf Financial';

export interface InviteWorkspaceInput {
  ecosystem: EcosystemName;
  host?: string | null;
}

export interface InviteShowRow {
  contentBlockId: string;
  showId: string;
  showName: string;
  showColor: string;
  scheduledDate: string;
  scheduledTime: string;
  tags: string[];
  totalSlots: number;
  filledSlots: number;
  openSlots: number;
}

export interface InviteGuestRow {
  id: string;
  name: string;
  xHandle: string | null;
  followerCount: number | null;
  timezone: string | null;
  categoryTags: string[];
  lastAppearanceDate: string | null;
}

export interface CollisionRow {
  inviteId: string;
  guestId: string;
  guestName: string;
  ecosystem: EcosystemName;
  sentFromAccount: string;
  showName: string;
  showDate: string;
  status: string;
}

export interface ResponseRow {
  inviteId: string;
  guestId: string;
  guestName: string;
  guestHandle: string | null;
  showName: string;
  showDate: string;
  sentFromAccount: string;
  status: string;
}

export interface ManagerFillRateRow {
  totalShows: number;
  filledShows: number;
  fillRatePercent: number;
}

export interface InviteWorkspacePayload {
  ecosystems: EcosystemName[];
  hosts: string[];
  senderAccounts: string[];
  shows: InviteShowRow[];
  guests: InviteGuestRow[];
  collisions: CollisionRow[];
  responseBuckets: {
    yes: ResponseRow[];
    no: ResponseRow[];
    noResponse: ResponseRow[];
  };
  managerFillRate: ManagerFillRateRow;
}

const ECOSYSTEMS: EcosystemName[] = ['Wolf Crypto', 'Wolf Bitcoin', 'Wolf Financial'];

const ECOSYSTEM_ACCOUNTS: Record<EcosystemName, string[]> = {
  'Wolf Crypto': ['@WolfCrypto'],
  'Wolf Bitcoin': ['@WolfBitcoin'],
  'Wolf Financial': ['@WolfFinancial', '@GavBlaxberg', '@EvanWolf'],
};

const WOLF_FINANCIAL_HOSTS = ['Eva', 'Jordan', 'Amp'];

function startOfWeekMonday(base: Date): Date {
  const date = new Date(base);
  const day = date.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  date.setDate(date.getDate() + diff);
  date.setHours(0, 0, 0, 0);
  return date;
}

function endOfWeekSunday(base: Date): Date {
  const start = startOfWeekMonday(base);
  const end = new Date(start);
  end.setDate(start.getDate() + 6);
  end.setHours(23, 59, 59, 999);
  return end;
}

function inferEcosystem(showName: string): EcosystemName {
  const lower = showName.toLowerCase();
  if (lower.includes('bitcoin')) return 'Wolf Bitcoin';
  if (lower.includes('crypto')) return 'Wolf Crypto';
  return 'Wolf Financial';
}

function inferEcosystemFromAccount(account: string): EcosystemName {
  const value = account.toLowerCase();
  if (value.includes('wolfbitcoin')) return 'Wolf Bitcoin';
  if (value.includes('wolfcrypto')) return 'Wolf Crypto';
  return 'Wolf Financial';
}

function inferShowTags(name: string): string[] {
  const lower = name.toLowerCase();
  const tags = new Set<string>();

  if (lower.includes('bitcoin')) {
    tags.add('bitcoin');
    tags.add('etf');
  }
  if (lower.includes('trading')) {
    tags.add('day trading');
    tags.add('tech');
  }
  if (lower.includes('interview')) {
    tags.add('tech');
    tags.add('rwa');
  }
  if (lower.includes('financial')) {
    tags.add('macro');
    tags.add('etf');
  }
  if (lower.includes('crypto')) {
    tags.add('crypto');
  }
  if (tags.size === 0) {
    tags.add('crypto');
  }

  return Array.from(tags);
}

function firstName(name: string): string {
  return name.trim().split(/\s+/)[0] || name;
}

function toShowDate(date: string, time: string): Date {
  return new Date(`${date}T${time}:00`);
}

function formatDay(date: Date): string {
  return date.toLocaleDateString('en-US', { weekday: 'long' });
}

function formatTime(date: Date): string {
  return date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

function buildInviteMessage(
  guestName: string,
  showName: string,
  showDate: Date,
  hostName: string,
  matchingTag: string | null
): string {
  const tagContext = matchingTag ? ` around ${matchingTag}` : '';
  return `Hey ${firstName(guestName)}, I know you had a great week${tagContext}. We'd love to have you on ${showName} this ${formatDay(showDate)} at ${formatTime(showDate)} with ${hostName}. Interested?`;
}

export async function getInvites(filters?: {
  status?: string;
  limit?: number;
}) {
  const conditions = [];

  if (filters?.status) {
    conditions.push(eq(invites.status, filters.status));
  }

  const result = await db
    .select()
    .from(invites)
    .where(conditions.length > 0 ? conditions[0] : undefined)
    .orderBy(desc(invites.createdAt))
    .limit(filters?.limit || 50);

  return result;
}

export async function sendInvite(data: {
  guestId: string;
  showName: string;
  showDate: Date;
  channel: string;
  sentFromAccount: string;
  message?: string;
  contentBlockId?: string;
}) {
  const user = await getCurrentUser();
  if (!user) throw new Error('Unauthorized');

  const [invite] = await db
    .insert(invites)
    .values({
      guestId: data.guestId,
      showName: data.showName,
      showDate: data.showDate,
      channel: data.channel,
      sentById: user.id,
      sentFromAccount: data.sentFromAccount,
      message: data.message || null,
      contentBlockId: data.contentBlockId || null,
      status: 'sent',
      sentAt: new Date(),
    })
    .returning();

  // Update guest's last invited info
  await db
    .update(guests)
    .set({
      lastInvitedById: user.id,
      lastInvitedFromAccount: data.sentFromAccount,
      lastContactedDate: new Date(),
      updatedAt: new Date(),
    })
    .where(eq(guests.id, data.guestId));

  return invite;
}

export async function updateInviteStatus(
  id: string,
  status: string
) {
  const [updated] = await db
    .update(invites)
    .set({
      status,
      respondedAt: ['accepted', 'confirmed', 'declined'].includes(status) ? new Date() : null,
    })
    .where(eq(invites.id, id))
    .returning();

  return updated;
}

export async function getPhase1InviteWorkspace(
  input: InviteWorkspaceInput
): Promise<InviteWorkspacePayload> {
  const now = new Date();
  const nextTenDays = new Date(now);
  nextTenDays.setDate(nextTenDays.getDate() + 10);
  const weekStart = startOfWeekMonday(now);
  const weekEnd = endOfWeekSunday(now);

  const blocks = await db
    .select({
      contentBlockId: contentBlocks.id,
      showId: shows.id,
      showName: shows.name,
      showColor: shows.color,
      guestSlots: shows.guestSlots,
      scheduledDate: contentBlocks.scheduledDate,
      scheduledTime: contentBlocks.scheduledTime,
    })
    .from(contentBlocks)
    .innerJoin(shows, eq(contentBlocks.showId, shows.id))
    .where(
      and(
        gte(contentBlocks.scheduledDate, now.toISOString().slice(0, 10)),
        lte(contentBlocks.scheduledDate, nextTenDays.toISOString().slice(0, 10))
      )
    );

  const ecosystemBlocks = blocks.filter(
    (row) => inferEcosystem(row.showName) === input.ecosystem
  );

  const blockIds = ecosystemBlocks.map((b) => b.contentBlockId);

  let acceptedInvitesByBlock: Record<string, number> = {};
  let rosteredByBlock: Record<string, number> = {};

  if (blockIds.length > 0) {
    const inviteRows = await db
      .select({
        contentBlockId: invites.contentBlockId,
        status: invites.status,
      })
      .from(invites)
      .where(inArray(invites.contentBlockId, blockIds));

    acceptedInvitesByBlock = inviteRows.reduce<Record<string, number>>((acc, row) => {
      if (!row.contentBlockId) return acc;
      if (!['accepted', 'confirmed'].includes(row.status)) return acc;
      acc[row.contentBlockId] = (acc[row.contentBlockId] || 0) + 1;
      return acc;
    }, {});

    const appearanceRows = await db
      .select({
        contentBlockId: appearances.contentBlockId,
      })
      .from(appearances)
      .where(inArray(appearances.contentBlockId, blockIds));

    rosteredByBlock = appearanceRows.reduce<Record<string, number>>((acc, row) => {
      if (!row.contentBlockId) return acc;
      acc[row.contentBlockId] = (acc[row.contentBlockId] || 0) + 1;
      return acc;
    }, {});
  }

  const showsForWeek: InviteShowRow[] = ecosystemBlocks
    .map((row) => {
      const filled = (acceptedInvitesByBlock[row.contentBlockId] || 0) + (rosteredByBlock[row.contentBlockId] || 0);
      const openSlots = Math.max(0, row.guestSlots - filled);
      return {
        contentBlockId: row.contentBlockId,
        showId: row.showId,
        showName: row.showName,
        showColor: row.showColor,
        scheduledDate: row.scheduledDate,
        scheduledTime: row.scheduledTime,
        tags: inferShowTags(row.showName),
        totalSlots: row.guestSlots,
        filledSlots: filled,
        openSlots,
      };
    })
    .filter((row) => {
      const day = new Date(`${row.scheduledDate}T00:00:00`).getDay();
      return day >= 1 && day <= 5;
    })
    .sort((a, b) => {
      const aDate = toShowDate(a.scheduledDate, a.scheduledTime).getTime();
      const bDate = toShowDate(b.scheduledDate, b.scheduledTime).getTime();
      return aDate - bDate;
    });

  const guestRows = await db
    .select({
      id: guests.id,
      name: guests.name,
      xHandle: guests.xHandle,
      followerCount: guests.followerCount,
      timezone: guests.timezone,
      categoryTags: guests.categoryTags,
      lastAppearanceDate: guests.lastAppearanceDate,
    })
    .from(guests)
    .orderBy(desc(guests.followerCount));

  const formattedGuests: InviteGuestRow[] = guestRows.map((row) => ({
    id: row.id,
    name: row.name,
    xHandle: row.xHandle,
    followerCount: row.followerCount,
    timezone: row.timezone,
    categoryTags: row.categoryTags || [],
    lastAppearanceDate: row.lastAppearanceDate ? row.lastAppearanceDate.toISOString() : null,
  }));

  const collisionInvites = await db
    .select({
      inviteId: invites.id,
      guestId: invites.guestId,
      guestName: guests.name,
      sentFromAccount: invites.sentFromAccount,
      showName: invites.showName,
      showDate: invites.showDate,
      status: invites.status,
    })
    .from(invites)
    .innerJoin(guests, eq(invites.guestId, guests.id))
    .where(and(gte(invites.showDate, weekStart), lte(invites.showDate, weekEnd)));

  const collisions = collisionInvites
    .map((row) => ({
      inviteId: row.inviteId,
      guestId: row.guestId,
      guestName: row.guestName,
      ecosystem: inferEcosystemFromAccount(row.sentFromAccount),
      sentFromAccount: row.sentFromAccount,
      showName: row.showName,
      showDate: row.showDate.toISOString(),
      status: row.status,
    }))
    .filter((row) => row.ecosystem !== input.ecosystem);

  const responseRows = await db
    .select({
      inviteId: invites.id,
      guestId: invites.guestId,
      guestName: guests.name,
      guestHandle: guests.xHandle,
      showName: invites.showName,
      showDate: invites.showDate,
      sentFromAccount: invites.sentFromAccount,
      status: invites.status,
    })
    .from(invites)
    .innerJoin(guests, eq(invites.guestId, guests.id))
    .where(and(gte(invites.showDate, now), lte(invites.showDate, nextTenDays)));

  const scopedResponses = responseRows
    .filter((row) => inferEcosystemFromAccount(row.sentFromAccount) === input.ecosystem)
    .map((row) => ({
      inviteId: row.inviteId,
      guestId: row.guestId,
      guestName: row.guestName,
      guestHandle: row.guestHandle,
      showName: row.showName,
      showDate: row.showDate.toISOString(),
      sentFromAccount: row.sentFromAccount,
      status: row.status,
    }));

  const responseBuckets = {
    yes: scopedResponses.filter((row) => ['accepted', 'confirmed'].includes(row.status)),
    no: scopedResponses.filter((row) => row.status === 'declined'),
    noResponse: scopedResponses.filter((row) =>
      ['queued', 'sent', 'delivered', 'no_response'].includes(row.status)
    ),
  };

  const nextWeekStart = new Date(weekStart);
  nextWeekStart.setDate(nextWeekStart.getDate() + 7);
  const nextWeekEnd = endOfWeekSunday(nextWeekStart);

  const nextWeekShows = showsForWeek.filter((row) => {
    const showDate = toShowDate(row.scheduledDate, row.scheduledTime);
    return showDate >= nextWeekStart && showDate <= nextWeekEnd;
  });

  const filledShows = nextWeekShows.filter((row) => row.openSlots === 0).length;
  const fillRatePercent =
    nextWeekShows.length > 0
      ? Math.round((filledShows / nextWeekShows.length) * 100)
      : 0;

  const managerFillRate: ManagerFillRateRow = {
    totalShows: nextWeekShows.length,
    filledShows,
    fillRatePercent,
  };

  const senderAccounts = ECOSYSTEM_ACCOUNTS[input.ecosystem];
  const hostRows = await db
    .select({ name: users.name })
    .from(users)
    .orderBy(users.name);
  const hosts = Array.from(
    new Set(
      input.ecosystem === 'Wolf Financial'
        ? [...WOLF_FINANCIAL_HOSTS, ...hostRows.map((h) => h.name)]
        : hostRows.map((h) => h.name)
    )
  );

  return {
    ecosystems: ECOSYSTEMS,
    hosts,
    senderAccounts,
    shows: showsForWeek,
    guests: formattedGuests,
    collisions,
    responseBuckets,
    managerFillRate,
  };
}

export async function sendPhase1BatchInvites(input: {
  ecosystem: EcosystemName;
  host: string;
  senderAccount: string;
  contentBlockIds: string[];
  guestIds: string[];
}) {
  const user = await getCurrentUser();
  if (!user) throw new Error('Unauthorized');
  if (input.contentBlockIds.length === 0 || input.guestIds.length === 0) {
    return { sentCount: 0, skippedCount: 0 };
  }

  const selectedBlocks = await db
    .select({
      contentBlockId: contentBlocks.id,
      showName: shows.name,
      scheduledDate: contentBlocks.scheduledDate,
      scheduledTime: contentBlocks.scheduledTime,
    })
    .from(contentBlocks)
    .innerJoin(shows, eq(contentBlocks.showId, shows.id))
    .where(inArray(contentBlocks.id, input.contentBlockIds));

  const selectedGuests = await db
    .select({
      id: guests.id,
      name: guests.name,
      xHandle: guests.xHandle,
      categoryTags: guests.categoryTags,
    })
    .from(guests)
    .where(inArray(guests.id, input.guestIds));

  const weekStart = startOfWeekMonday(new Date());
  const weekEnd = endOfWeekSunday(new Date());

  const existingWeekInvites = await db
    .select({
      guestId: invites.guestId,
      sentFromAccount: invites.sentFromAccount,
      showDate: invites.showDate,
    })
    .from(invites)
    .where(and(gte(invites.showDate, weekStart), lte(invites.showDate, weekEnd)));

  let sentCount = 0;
  let skippedCount = 0;

  for (const block of selectedBlocks) {
    const showTags = inferShowTags(block.showName);
    const showDate = toShowDate(block.scheduledDate, block.scheduledTime);

    for (const guest of selectedGuests) {
      const guestTags = guest.categoryTags || [];
      const matchingTag = showTags.find((tag) =>
        guestTags.some((gTag) => gTag.toLowerCase() === tag.toLowerCase())
      );

      if (!matchingTag && guestTags.length > 0) {
        skippedCount += 1;
        continue;
      }

      const hasCollision = existingWeekInvites.some((existing) => {
        if (existing.guestId !== guest.id) return false;
        const existingEco = inferEcosystemFromAccount(existing.sentFromAccount);
        return existingEco !== input.ecosystem;
      });

      if (hasCollision) {
        skippedCount += 1;
        continue;
      }

      const message = buildInviteMessage(
        guest.name,
        block.showName,
        showDate,
        input.host,
        matchingTag || null
      );

      if (guest.xHandle) {
        await sendDM(input.senderAccount, guest.xHandle.replace('@', ''), message);
      }

      await db.insert(invites).values({
        guestId: guest.id,
        contentBlockId: block.contentBlockId,
        showName: block.showName,
        showDate,
        channel: 'x_dm',
        status: 'sent',
        sentById: user.id,
        sentFromAccount: input.senderAccount,
        message,
        sentAt: new Date(),
      });

      await db
        .update(guests)
        .set({
          lastInvitedById: user.id,
          lastInvitedFromAccount: input.senderAccount,
          lastContactedDate: new Date(),
          updatedAt: new Date(),
        })
        .where(eq(guests.id, guest.id));

      sentCount += 1;
    }
  }

  return { sentCount, skippedCount };
}

export async function addInviteGuestToRoster(inviteId: string) {
  const [invite] = await db
    .select({
      id: invites.id,
      guestId: invites.guestId,
      contentBlockId: invites.contentBlockId,
      showName: invites.showName,
      showDate: invites.showDate,
    })
    .from(invites)
    .where(eq(invites.id, inviteId))
    .limit(1);

  if (!invite) throw new Error('Invite not found');
  const existingAppearance = invite.contentBlockId
    ? await db
        .select({ id: appearances.id })
        .from(appearances)
        .where(
          and(
            eq(appearances.guestId, invite.guestId),
            eq(appearances.contentBlockId, invite.contentBlockId)
          )
        )
        .limit(1)
    : [];

  if (existingAppearance.length === 0) {
    await db.insert(appearances).values({
      guestId: invite.guestId,
      contentBlockId: invite.contentBlockId,
      showName: invite.showName,
      showDate: invite.showDate,
    });
  }

  await db
    .update(invites)
    .set({
      status: 'confirmed',
      respondedAt: new Date(),
    })
    .where(eq(invites.id, inviteId));
}

export async function markInviteNoResponse(inviteId: string) {
  await db
    .update(invites)
    .set({
      status: 'no_response',
    })
    .where(eq(invites.id, inviteId));
}

export async function sendFollowUpForInvite(inviteId: string) {
  const user = await getCurrentUser();
  if (!user) throw new Error('Unauthorized');

  const [invite] = await db
    .select({
      id: invites.id,
      guestId: invites.guestId,
      showName: invites.showName,
      showDate: invites.showDate,
      sentFromAccount: invites.sentFromAccount,
      guestName: guests.name,
      guestHandle: guests.xHandle,
    })
    .from(invites)
    .innerJoin(guests, eq(invites.guestId, guests.id))
    .where(eq(invites.id, inviteId))
    .limit(1);

  if (!invite) throw new Error('Invite not found');

  const followUpMessage = `Hey ${firstName(invite.guestName)}, quick follow-up on ${invite.showName} for ${formatDay(invite.showDate)} at ${formatTime(invite.showDate)}. We'd love to have you join if you're available.`;

  if (invite.guestHandle) {
    await sendDM(
      invite.sentFromAccount,
      invite.guestHandle.replace('@', ''),
      followUpMessage
    );
  }

  await db.insert(interactions).values({
    guestId: invite.guestId,
    userId: user.id,
    type: 'follow_up',
    channel: 'x_dm',
    fromAccount: invite.sentFromAccount,
    direction: 'outbound',
    messagePreview: followUpMessage,
  });
}
