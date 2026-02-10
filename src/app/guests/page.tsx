import { getGuests, getShows } from "@/lib/data";
import { GuestsClient } from "@/components/guests/guests-client";

export default function GuestsPage() {
  const guests = getGuests();
  const shows = getShows();

  return (
    <div>
      <div className="mb-6 flex items-baseline justify-between">
        <h1 className="text-2xl font-bold text-text-primary">Guests</h1>
        <span className="text-sm text-text-muted">
          {guests.length} guest{guests.length !== 1 ? "s" : ""}
        </span>
      </div>
      <GuestsClient guests={guests} shows={shows} />
    </div>
  );
}
