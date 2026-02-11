'use server';

import { db } from '@/db';
import { invites, guests } from '@/db/schema';
import { eq, desc } from 'drizzle-orm';
import { getCurrentUser } from '@/lib/auth-helpers';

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
