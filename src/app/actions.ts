"use server";

import {
  getGuests,
  getGuestById,
  createGuest,
  updateGuest,
  deleteGuest,
  getShows,
  getShowById,
  createShow,
  updateShow,
  getContentBlocks,
  getContentBlockById,
  createContentBlock,
  updateContentBlock,
  getInvites,
  createInvite,
  updateInvite,
  getAppearances,
  createAppearance,
  getInteractions,
  createInteraction,
  getNotifications,
  markNotificationRead,
  markAllNotificationsRead,
  getDmTemplates,
  createDmTemplate,
  updateDmTemplate,
  deleteDmTemplate,
  getUsers,
  getUserById,
  getCurrentUser,
} from "@/lib/data";
import type { Guest, Show, ContentBlock, Invite, Appearance, Interaction } from "@/db/schema";
import { revalidatePath } from "next/cache";

// ─── Guest Actions ─────────────────────────────────────────

export async function fetchGuests(filters?: {
  search?: string;
  lifecycleStage?: string;
  categoryTag?: string;
  source?: string;
}) {
  return getGuests(filters);
}

export async function fetchGuestById(id: string) {
  return getGuestById(id);
}

export async function addGuest(data: Partial<Guest>) {
  const guest = createGuest(data);
  revalidatePath("/guests");
  return guest;
}

export async function editGuest(id: string, data: Partial<Guest>) {
  const guest = updateGuest(id, data);
  revalidatePath("/guests");
  revalidatePath(`/guests/${id}`);
  return guest;
}

export async function removeGuest(id: string) {
  const result = deleteGuest(id);
  revalidatePath("/guests");
  return result;
}

export async function pauseGuest(id: string, duration: number, reason: string) {
  const pauseUntil = new Date();
  pauseUntil.setDate(pauseUntil.getDate() + duration);
  const guest = updateGuest(id, {
    lifecycleStage: "paused",
    pauseUntil,
    pauseReason: reason,
  });
  revalidatePath("/guests");
  revalidatePath(`/guests/${id}`);
  return guest;
}

// ─── Show Actions ──────────────────────────────────────────

export async function fetchShows() {
  return getShows();
}

export async function fetchShowById(id: string) {
  return getShowById(id);
}

export async function addShow(data: Partial<Show>) {
  const show = createShow(data);
  revalidatePath("/shows");
  return show;
}

export async function editShow(id: string, data: Partial<Show>) {
  const show = updateShow(id, data);
  revalidatePath("/shows");
  return show;
}

export async function generateWeekSchedule() {
  const allShows = getShows().filter((s) => s.active);
  const created: ContentBlock[] = [];
  const dayMap: Record<string, number> = {
    mon: 1, tue: 2, wed: 3, thu: 4, fri: 5, sat: 6, sun: 0,
  };

  const now = new Date();
  const startOfNextWeek = new Date(now);
  const currentDay = now.getDay();
  const daysUntilNextMon = currentDay === 0 ? 1 : 8 - currentDay;
  startOfNextWeek.setDate(now.getDate() + daysUntilNextMon);

  for (const show of allShows) {
    if (!show.defaultDayOfWeek) continue;
    const targetDay = dayMap[show.defaultDayOfWeek.toLowerCase()] ?? 1;

    const blockDate = new Date(startOfNextWeek);
    const diff = (targetDay - 1 + 7) % 7;
    blockDate.setDate(startOfNextWeek.getDate() + diff);

    const dateStr = blockDate.toISOString().split("T")[0];

    // Parse time
    const timeParts = (show.defaultTime || "11:00").split(":");
    const hours = parseInt(timeParts[0]);
    const minutes = parseInt(timeParts[1] || "0");

    const timeStart = new Date(blockDate);
    timeStart.setHours(hours, minutes, 0, 0);

    const timeEnd = new Date(timeStart);
    timeEnd.setMinutes(timeEnd.getMinutes() + (show.defaultDurationMinutes || 60));

    const block = createContentBlock({
      showId: show.id,
      title: show.name,
      date: dateStr,
      timeStart,
      timeEnd,
      hostIds: show.defaultHostIds,
      guestSlotsTotal: show.guestSlots || 2,
      status: "needs_guests",
    });
    created.push(block);
  }

  revalidatePath("/calendar");
  revalidatePath("/");
  return created;
}

// ─── Content Block Actions ─────────────────────────────────

export async function fetchContentBlocks(filters?: {
  dateFrom?: string;
  dateTo?: string;
  showId?: string;
  status?: string;
}) {
  return getContentBlocks(filters);
}

export async function fetchContentBlockById(id: string) {
  return getContentBlockById(id);
}

export async function addContentBlock(data: Partial<ContentBlock>) {
  const block = createContentBlock(data);
  revalidatePath("/calendar");
  revalidatePath("/");
  return block;
}

export async function editContentBlock(id: string, data: Partial<ContentBlock>) {
  const block = updateContentBlock(id, data);
  revalidatePath("/calendar");
  revalidatePath("/");
  return block;
}

// ─── Invite Actions ────────────────────────────────────────

export async function fetchInvites(filters?: {
  contentBlockId?: string;
  guestId?: string;
  status?: string;
}) {
  return getInvites(filters);
}

export async function addInvite(data: Partial<Invite>) {
  const invite = createInvite(data);
  // Also create an interaction record
  if (data.guestId && data.invitedByUserId) {
    createInteraction({
      guestId: data.guestId,
      userId: data.invitedByUserId,
      type: "invite_sent",
      content: `Invited to ${data.channel || "show"} via ${data.channel || "dm"}`,
      inviteId: invite.id,
    });
  }
  revalidatePath("/invites");
  revalidatePath("/calendar");
  return invite;
}

export async function editInvite(id: string, data: Partial<Invite>) {
  const invite = updateInvite(id, data);
  revalidatePath("/invites");
  revalidatePath("/calendar");
  return invite;
}

// ─── Appearance Actions ────────────────────────────────────

export async function fetchAppearances(filters?: {
  guestId?: string;
  contentBlockId?: string;
}) {
  return getAppearances(filters);
}

export async function addAppearance(data: Partial<Appearance>) {
  const appearance = createAppearance(data);

  // Update guest quality score
  if (data.guestId && data.quickRating) {
    const guest = getGuestById(data.guestId);
    if (guest) {
      const ratingValues: Record<string, number> = {
        fire: 9.5,
        solid: 7.5,
        meh: 4.0,
        no_rebook: 1.0,
      };
      const ratingVal = ratingValues[data.quickRating] || 5;
      const currentScore = guest.qualityScore || 5;
      const appearances = guest.totalAppearances || 0;
      // Weighted rolling average, recent ratings count more
      const newScore = (currentScore * appearances + ratingVal * 2) / (appearances + 2);
      updateGuest(data.guestId, {
        qualityScore: Math.round(newScore * 10) / 10,
        totalAppearances: appearances + 1,
        lastAppearanceDate: new Date(),
      });
    }
  }

  revalidatePath("/calendar");
  revalidatePath("/guests");
  return appearance;
}

// ─── Interaction Actions ───────────────────────────────────

export async function fetchInteractions(filters?: {
  guestId?: string;
  limit?: number;
}) {
  return getInteractions(filters);
}

export async function addInteraction(data: Partial<Interaction>) {
  const interaction = createInteraction(data);
  revalidatePath("/");
  return interaction;
}

// ─── Notification Actions ──────────────────────────────────

export async function fetchNotifications(userId: string) {
  return getNotifications(userId);
}

export async function readNotification(id: string) {
  markNotificationRead(id);
  revalidatePath("/");
}

export async function readAllNotifications(userId: string) {
  markAllNotificationsRead(userId);
  revalidatePath("/");
}

// ─── DM Template Actions ──────────────────────────────────

export async function fetchDmTemplates() {
  return getDmTemplates();
}

export async function addDmTemplate(data: { name: string; content: string; showId?: string }) {
  const template = createDmTemplate(data);
  revalidatePath("/settings");
  return template;
}

export async function editDmTemplate(id: string, data: { name?: string; content?: string; showId?: string }) {
  const template = updateDmTemplate(id, data);
  revalidatePath("/settings");
  return template;
}

export async function removeDmTemplate(id: string) {
  const result = deleteDmTemplate(id);
  revalidatePath("/settings");
  return result;
}

// ─── User Actions ──────────────────────────────────────────

export async function fetchUsers() {
  return getUsers();
}

export async function fetchUserById(id: string) {
  return getUserById(id);
}

export async function fetchCurrentUser() {
  return getCurrentUser();
}

// ─── Search Actions ────────────────────────────────────────

export async function globalSearch(query: string) {
  if (!query || query.length < 2) return { guests: [], shows: [], contentBlocks: [] };

  const q = query.toLowerCase();

  const guestResults = getGuests()
    .filter(
      (g) =>
        g.name?.toLowerCase().includes(q) ||
        g.xHandle?.toLowerCase().includes(q)
    )
    .slice(0, 5);

  const showResults = getShows()
    .filter((s) => s.name?.toLowerCase().includes(q))
    .slice(0, 3);

  const blockResults = getContentBlocks()
    .filter((b) => b.title?.toLowerCase().includes(q))
    .slice(0, 5);

  return { guests: guestResults, shows: showResults, contentBlocks: blockResults };
}
