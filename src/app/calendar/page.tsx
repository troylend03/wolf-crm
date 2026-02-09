import { getContentBlocks, getShows, getInvites, getGuests } from "@/lib/data";
import { CalendarClient } from "@/components/calendar/calendar-client";

export default function CalendarPage() {
  const contentBlocks = getContentBlocks();
  const shows = getShows();
  const invites = getInvites();
  const guests = getGuests();

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-text-primary">Calendar</h1>
        <p className="mt-1 text-sm text-text-muted">
          Schedule and manage your content blocks across all shows.
        </p>
      </div>

      <CalendarClient
        contentBlocks={contentBlocks}
        shows={shows}
        invites={invites}
        guests={guests}
      />
    </div>
  );
}
