import {
  getContentBlocks,
  getShows,
  getGuests,
  getInvites,
  getUsers,
  getCurrentUser,
} from "@/lib/data";
import { InvitesClient } from "@/components/invites/invites-client";

export default function InvitesPage() {
  const today = new Date().toISOString().split("T")[0];

  const allContentBlocks = getContentBlocks();
  const upcomingBlocks = allContentBlocks.filter(
    (block) => block.date && block.date >= today
  );

  const shows = getShows();
  const guests = getGuests();
  const invites = getInvites();
  const users = getUsers();
  const currentUser = getCurrentUser();

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-text-primary">Invites</h1>
        <p className="mt-1 text-sm text-text-muted">
          Manage guest invitations for upcoming content blocks.
        </p>
      </div>

      <InvitesClient
        contentBlocks={upcomingBlocks}
        shows={shows}
        guests={guests}
        invites={invites}
        users={users}
        currentUser={currentUser}
      />
    </div>
  );
}
