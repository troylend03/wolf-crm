import { getShows, getUsers } from "@/lib/data";
import { ShowsClient } from "@/components/shows/shows-client";

export default function ShowsPage() {
  const shows = getShows();
  const users = getUsers();

  return (
    <div>
      <h1 className="text-2xl font-bold text-text-primary mb-6">Shows</h1>
      <ShowsClient shows={shows} users={users} />
    </div>
  );
}
