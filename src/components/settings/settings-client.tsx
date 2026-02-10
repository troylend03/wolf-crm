"use client";

import { useState, useTransition } from "react";
import {
  Settings,
  MessageSquare,
  Plus,
  Edit,
  Trash,
  User,
  Mail,
  AtSign,
  Users,
  X,
} from "lucide-react";
import type { DmTemplate, Show, User as UserType } from "@/db/schema";
import { addDmTemplate, editDmTemplate, removeDmTemplate } from "@/app/actions";

// ─── Types ──────────────────────────────────────────────────────────────────

interface SettingsClientProps {
  dmTemplates: DmTemplate[];
  shows: Show[];
  currentUser: UserType;
  users: UserType[];
}

interface TemplateFormData {
  name: string;
  content: string;
  showId: string;
}

// ─── Available template variables ───────────────────────────────────────────

const templateVariables = [
  { key: "{guest_name}", desc: "Guest's name" },
  { key: "{show_name}", desc: "Show name" },
  { key: "{date}", desc: "Episode date" },
  { key: "{time}", desc: "Episode time" },
  { key: "{host_name}", desc: "Host's name" },
];

// ─── Component ──────────────────────────────────────────────────────────────

export function SettingsClient({
  dmTemplates,
  shows,
  currentUser,
  users,
}: SettingsClientProps) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<DmTemplate | null>(
    null
  );
  const [formData, setFormData] = useState<TemplateFormData>({
    name: "",
    content: "",
    showId: "",
  });
  const [isPending, startTransition] = useTransition();

  function openAddDialog() {
    setEditingTemplate(null);
    setFormData({ name: "", content: "", showId: "" });
    setDialogOpen(true);
  }

  function openEditDialog(template: DmTemplate) {
    setEditingTemplate(template);
    setFormData({
      name: template.name || "",
      content: template.content || "",
      showId: template.showId || "",
    });
    setDialogOpen(true);
  }

  function closeDialog() {
    setDialogOpen(false);
    setEditingTemplate(null);
  }

  function handleSave() {
    if (!formData.name.trim() || !formData.content.trim()) return;
    startTransition(async () => {
      if (editingTemplate) {
        await editDmTemplate(editingTemplate.id, {
          name: formData.name,
          content: formData.content,
          showId: formData.showId || undefined,
        });
      } else {
        await addDmTemplate({
          name: formData.name,
          content: formData.content,
          showId: formData.showId || undefined,
        });
      }
      closeDialog();
    });
  }

  function handleDelete(id: string) {
    startTransition(async () => {
      await removeDmTemplate(id);
    });
  }

  function getShowName(showId: string | null): string {
    if (!showId) return "Global";
    const show = shows.find((s) => s.id === showId);
    return show?.name || "Unknown Show";
  }

  function getRoleBadgeClass(role: string | null): string {
    switch (role) {
      case "admin":
        return "bg-purple-500/10 text-purple-400";
      case "creator":
        return "bg-blue-500/10 text-blue-400";
      case "ops":
        return "bg-green-500/10 text-green-400";
      default:
        return "bg-zinc-700 text-zinc-300";
    }
  }

  return (
    <div className="flex flex-col gap-6">
      {/* ── Profile Section ──────────────────────────────────── */}
      <section className="rounded-xl border border-[#262626] bg-[#111111] p-6">
        <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-white">
          <User size={20} className="text-[#0E61FC]" />
          Profile
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <ProfileField
            icon={<User size={16} />}
            label="Name"
            value={currentUser.name || "-"}
          />
          <ProfileField
            icon={<Mail size={16} />}
            label="Email"
            value={currentUser.email || "-"}
          />
          <ProfileField
            icon={<Settings size={16} />}
            label="Role"
            value={
              <span
                className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${getRoleBadgeClass(currentUser.role)}`}
              >
                {currentUser.role || "unknown"}
              </span>
            }
          />
          <ProfileField
            icon={<AtSign size={16} />}
            label="X Handle"
            value={currentUser.xHandle || "-"}
          />
        </div>
      </section>

      {/* ── DM Templates Section ─────────────────────────────── */}
      <section className="rounded-xl border border-[#262626] bg-[#111111] p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-white">
            <MessageSquare size={20} className="text-[#0E61FC]" />
            DM Templates
          </h2>
          <button
            onClick={openAddDialog}
            className="flex items-center gap-1.5 rounded-lg bg-[#0E61FC] px-3 py-1.5 text-sm font-medium text-white hover:bg-[#0A4FD4] transition-colors"
          >
            <Plus size={16} />
            Add Template
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {dmTemplates.map((template) => (
            <div
              key={template.id}
              className="group rounded-lg border border-[#262626] bg-[#0a0a0a] p-4 transition-colors hover:border-[#333333]"
            >
              <div className="mb-2 flex items-start justify-between">
                <h3 className="text-sm font-semibold text-white">
                  {template.name}
                </h3>
                <div className="flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                  <button
                    onClick={() => openEditDialog(template)}
                    className="rounded p-1 text-text-muted hover:bg-[#1a1a1a] hover:text-white transition-colors"
                    title="Edit template"
                  >
                    <Edit size={14} />
                  </button>
                  <button
                    onClick={() => handleDelete(template.id)}
                    className="rounded p-1 text-text-muted hover:bg-red-500/10 hover:text-red-400 transition-colors"
                    title="Delete template"
                  >
                    <Trash size={14} />
                  </button>
                </div>
              </div>
              <p className="mb-3 text-xs leading-relaxed text-text-secondary line-clamp-3">
                {(template.content || "").slice(0, 100)}
                {(template.content || "").length > 100 ? "..." : ""}
              </p>
              <span className="inline-flex rounded-full bg-[#1a1a1a] px-2 py-0.5 text-xs text-text-muted">
                {getShowName(template.showId)}
              </span>
            </div>
          ))}
        </div>

        {dmTemplates.length === 0 && (
          <p className="py-8 text-center text-sm text-text-muted">
            No DM templates yet. Click &quot;Add Template&quot; to create one.
          </p>
        )}
      </section>

      {/* ── Team Section ─────────────────────────────────────── */}
      <section className="rounded-xl border border-[#262626] bg-[#111111] p-6">
        <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-white">
          <Users size={20} className="text-[#0E61FC]" />
          Team
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#262626] text-left text-text-muted">
                <th className="pb-3 pr-4 font-medium">Name</th>
                <th className="pb-3 pr-4 font-medium">Email</th>
                <th className="pb-3 pr-4 font-medium">Role</th>
                <th className="pb-3 font-medium">X Handle</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr
                  key={user.id}
                  className="border-b border-[#262626]/50 last:border-0"
                >
                  <td className="py-3 pr-4 font-medium text-white">
                    {user.name || "-"}
                    {user.id === currentUser.id && (
                      <span className="ml-2 text-xs text-text-muted">
                        (you)
                      </span>
                    )}
                  </td>
                  <td className="py-3 pr-4 text-text-secondary">
                    {user.email || "-"}
                  </td>
                  <td className="py-3 pr-4">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${getRoleBadgeClass(user.role)}`}
                    >
                      {user.role || "unknown"}
                    </span>
                  </td>
                  <td className="py-3 text-text-secondary">
                    {user.xHandle || "-"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* ── Template Dialog (Add/Edit) ───────────────────────── */}
      {dialogOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={closeDialog}
          />

          {/* Dialog */}
          <div className="relative z-10 w-full max-w-lg rounded-xl border border-[#262626] bg-[#111111] p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-white">
                {editingTemplate ? "Edit Template" : "Add Template"}
              </h3>
              <button
                onClick={closeDialog}
                className="rounded-lg p-1 text-text-muted hover:bg-[#1a1a1a] hover:text-white transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-4">
              {/* Name */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-text-secondary">
                  Template Name
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, name: e.target.value }))
                  }
                  placeholder="e.g. Standard Invite"
                  className="w-full rounded-lg border border-[#262626] bg-[#0a0a0a] px-3 py-2 text-sm text-white placeholder:text-text-muted focus:border-[#0E61FC] focus:outline-none focus:ring-1 focus:ring-[#0E61FC]"
                />
              </div>

              {/* Content */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-text-secondary">
                  Message Content
                </label>
                <textarea
                  value={formData.content}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      content: e.target.value,
                    }))
                  }
                  placeholder="Hey {guest_name}! We'd love to have you on..."
                  rows={5}
                  className="w-full rounded-lg border border-[#262626] bg-[#0a0a0a] px-3 py-2 text-sm text-white placeholder:text-text-muted focus:border-[#0E61FC] focus:outline-none focus:ring-1 focus:ring-[#0E61FC] resize-none"
                />
              </div>

              {/* Variable helper */}
              <div className="rounded-lg border border-[#262626] bg-[#0a0a0a] p-3">
                <p className="mb-2 text-xs font-medium text-text-muted uppercase tracking-wider">
                  Available Variables
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {templateVariables.map((v) => (
                    <button
                      key={v.key}
                      type="button"
                      onClick={() =>
                        setFormData((prev) => ({
                          ...prev,
                          content: prev.content + v.key,
                        }))
                      }
                      className="rounded-md bg-[#1a1a1a] px-2 py-1 text-xs text-text-secondary hover:bg-[#262626] hover:text-white transition-colors"
                      title={v.desc}
                    >
                      {v.key}
                    </button>
                  ))}
                </div>
              </div>

              {/* Show select */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-text-secondary">
                  Show (optional)
                </label>
                <select
                  value={formData.showId}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      showId: e.target.value,
                    }))
                  }
                  className="w-full rounded-lg border border-[#262626] bg-[#0a0a0a] px-3 py-2 text-sm text-white focus:border-[#0E61FC] focus:outline-none focus:ring-1 focus:ring-[#0E61FC]"
                >
                  <option value="">Global (all shows)</option>
                  {shows.map((show) => (
                    <option key={show.id} value={show.id}>
                      {show.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Actions */}
            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={closeDialog}
                className="rounded-lg border border-[#262626] bg-transparent px-4 py-2 text-sm font-medium text-text-secondary hover:bg-[#1a1a1a] hover:text-white transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={
                  isPending ||
                  !formData.name.trim() ||
                  !formData.content.trim()
                }
                className="rounded-lg bg-[#0E61FC] px-4 py-2 text-sm font-medium text-white hover:bg-[#0A4FD4] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {isPending
                  ? "Saving..."
                  : editingTemplate
                    ? "Save Changes"
                    : "Create Template"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Profile Field ──────────────────────────────────────────────────────────

function ProfileField({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div className="flex items-start gap-3 rounded-lg border border-[#262626] bg-[#0a0a0a] p-3">
      <span className="mt-0.5 text-text-muted">{icon}</span>
      <div>
        <p className="text-xs font-medium uppercase tracking-wider text-text-muted">
          {label}
        </p>
        <div className="mt-0.5 text-sm text-white">{value}</div>
      </div>
    </div>
  );
}
