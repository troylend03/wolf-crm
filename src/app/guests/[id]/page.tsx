import { notFound } from "next/navigation";
import {
  getGuestById,
  getAppearances,
  getInvites,
  getInteractions,
  getContentBlocks,
  getShows,
  getUsers,
} from "@/lib/data";
import { GuestProfileClient } from "@/components/guests/guest-profile-client";

interface GuestPageProps {
  params: Promise<{ id: string }>;
}

export default async function GuestPage({ params }: GuestPageProps) {
  const { id } = await params;
  const guest = getGuestById(id);

  if (!guest) {
    notFound();
  }

  const appearances = getAppearances({ guestId: id });
  const invites = getInvites({ guestId: id });
  const interactions = getInteractions({ guestId: id });
  const contentBlocks = getContentBlocks();
  const shows = getShows();
  const users = getUsers();

  return (
    <GuestProfileClient
      guest={guest}
      appearances={appearances}
      invites={invites}
      interactions={interactions}
      contentBlocks={contentBlocks}
      shows={shows}
      users={users}
    />
  );
}
