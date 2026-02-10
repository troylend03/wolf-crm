import {
  getDmTemplates,
  getShows,
  getCurrentUser,
  getUsers,
} from "@/lib/data";
import { SettingsClient } from "@/components/settings/settings-client";

export default function SettingsPage() {
  const dmTemplates = getDmTemplates();
  const shows = getShows();
  const currentUser = getCurrentUser();
  const users = getUsers();

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-text-primary">Settings</h1>
        <p className="mt-1 text-sm text-text-muted">
          Manage your profile, DM templates, and team.
        </p>
      </div>

      <SettingsClient
        dmTemplates={dmTemplates}
        shows={shows}
        currentUser={currentUser}
        users={users}
      />
    </div>
  );
}
