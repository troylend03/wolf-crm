'use server';

import { db } from '@/db';
import { guests } from '@/db/schema';
import { eq, and, sql } from 'drizzle-orm';
import { getCurrentUser } from '@/lib/auth-helpers';

export async function getGuests(filters?: {
  search?: string;
  lifecycleStage?: string;
  flag?: string;
  source?: string;
  limit?: number;
  offset?: number;
}) {
  const conditions = [];

  if (filters?.search) {
    conditions.push(
      sql`(${guests.name} ILIKE ${`%${filters.search}%`} OR ${guests.xHandle} ILIKE ${`%${filters.search}%`})`
    );
  }

  if (filters?.lifecycleStage) {
    conditions.push(eq(guests.lifecycleStage, filters.lifecycleStage));
  }

  if (filters?.flag && filters.flag !== 'none') {
    conditions.push(eq(guests.flag, filters.flag));
  }

  if (filters?.source) {
    conditions.push(eq(guests.source, filters.source));
  }

  const result = await db
    .select()
    .from(guests)
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .limit(filters?.limit || 50)
    .offset(filters?.offset || 0)
    .orderBy(guests.updatedAt);

  return result;
}

export async function getGuestById(id: string) {
  const [guest] = await db
    .select()
    .from(guests)
    .where(eq(guests.id, id))
    .limit(1);

  return guest || null;
}

export async function createGuest(data: {
  name: string;
  xHandle?: string;
  email?: string;
  bio?: string;
  source?: string;
  categoryTags?: string[];
  temperatureTags?: string[];
}) {
  const user = await getCurrentUser();
  if (!user) throw new Error('Unauthorized');

  const [newGuest] = await db
    .insert(guests)
    .values({
      name: data.name,
      xHandle: data.xHandle || null,
      email: data.email || null,
      bio: data.bio || null,
      source: data.source || 'manual',
      categoryTags: data.categoryTags || [],
      temperatureTags: data.temperatureTags || [],
      createdById: user.id,
    })
    .returning();

  return newGuest;
}

export async function updateGuest(
  id: string,
  data: Partial<{
    name: string;
    xHandle: string;
    email: string;
    bio: string;
    qualityScore: number;
    lifecycleStage: string;
    notes: string;
    temperatureTags: string[];
    categoryTags: string[];
    partnershipPotential: string[];
    partnershipNotes: string;
    communicationStyle: string;
    watchlistNote: string;
  }>
) {
  const user = await getCurrentUser();
  if (!user) throw new Error('Unauthorized');

  const [updated] = await db
    .update(guests)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(guests.id, id))
    .returning();

  return updated;
}

export async function flagGuest(
  id: string,
  flag: string,
  reason: string
) {
  const user = await getCurrentUser();
  if (!user) throw new Error('Unauthorized');

  const [updated] = await db
    .update(guests)
    .set({
      flag,
      flagReason: reason,
      flaggedById: user.id,
      flaggedAt: new Date(),
      updatedAt: new Date(),
    })
    .where(eq(guests.id, id))
    .returning();

  return updated;
}
