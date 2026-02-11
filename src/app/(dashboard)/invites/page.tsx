'use client';

import { useEffect, useMemo, useState, useTransition } from 'react';
import { AlertTriangle, Calendar, Loader2, Send } from 'lucide-react';
import {
  addInviteGuestToRoster,
  getPhase1InviteWorkspace,
  markInviteNoResponse,
  sendFollowUpForInvite,
  sendPhase1BatchInvites,
  type EcosystemName,
  type InviteWorkspacePayload,
} from '@/lib/actions/invite-actions';

type GuestDecision = 'yes' | 'no' | undefined;
type SortMode = 'followers' | 'last_appearance';

function formatShowDate(date: string, time: string): string {
  const d = new Date(`${date}T${time}:00`);
  return d.toLocaleString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export default function InvitesPage() {
  const [ecosystem, setEcosystem] = useState<EcosystemName>('Wolf Financial');
  const [host, setHost] = useState('Eva');
  const [senderAccount, setSenderAccount] = useState('@WolfFinancial');
  const [workspace, setWorkspace] = useState<InviteWorkspacePayload | null>(null);
  const [selectedShowIds, setSelectedShowIds] = useState<string[]>([]);
  const [tagFilter, setTagFilter] = useState<string>('all');
  const [sortMode, setSortMode] = useState<SortMode>('followers');
  const [decisions, setDecisions] = useState<Record<string, GuestDecision>>({});
  const [loading, setLoading] = useState(true);
  const [isPending, startTransition] = useTransition();
  const [sendMessage, setSendMessage] = useState<string>('');

  const loadWorkspace = async (eco: EcosystemName, hostName: string) => {
    setLoading(true);
    try {
      const next = await getPhase1InviteWorkspace({ ecosystem: eco, host: hostName });
      setWorkspace(next);
      if (!next.senderAccounts.includes(senderAccount)) {
        setSenderAccount(next.senderAccounts[0] || '');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWorkspace(ecosystem, host);
  }, [ecosystem, host]);

  const selectedShows = useMemo(() => {
    if (!workspace) return [];
    return workspace.shows.filter((show) => selectedShowIds.includes(show.contentBlockId));
  }, [workspace, selectedShowIds]);

  const showTagSet = useMemo(() => {
    const tags = new Set<string>();
    for (const show of selectedShows) {
      for (const tag of show.tags) tags.add(tag);
    }
    return tags;
  }, [selectedShows]);

  const allShowTags = useMemo(() => {
    if (!workspace) return [];
    const tags = new Set<string>();
    for (const show of workspace.shows) {
      for (const tag of show.tags) tags.add(tag);
    }
    return Array.from(tags).sort();
  }, [workspace]);

  const collisionMap = useMemo(() => {
    if (!workspace) return new Map<string, InviteWorkspacePayload['collisions']>();
    const map = new Map<string, InviteWorkspacePayload['collisions']>();
    for (const item of workspace.collisions) {
      const existing = map.get(item.guestId) || [];
      map.set(item.guestId, [...existing, item]);
    }
    return map;
  }, [workspace]);

  const filteredGuests = useMemo(() => {
    if (!workspace) return [];
    const source = workspace.guests.filter((guest) => {
      if (selectedShows.length === 0) return false;
      const matchesSelectedShows =
        guest.categoryTags.length === 0 ||
        guest.categoryTags.some((tag) => showTagSet.has(tag.toLowerCase()));
      const matchesTagFilter =
        tagFilter === 'all' ||
        guest.categoryTags.some(
          (tag) => tag.toLowerCase() === tagFilter.toLowerCase()
        );
      return matchesSelectedShows && matchesTagFilter;
    });

    const byFollowers = (a: (typeof source)[number], b: (typeof source)[number]) =>
      (b.followerCount || 0) - (a.followerCount || 0);

    const byLastAppearance = (
      a: (typeof source)[number],
      b: (typeof source)[number]
    ) =>
      new Date(b.lastAppearanceDate || 0).getTime() -
      new Date(a.lastAppearanceDate || 0).getTime();

    return [...source].sort(sortMode === 'followers' ? byFollowers : byLastAppearance);
  }, [workspace, selectedShows, showTagSet, sortMode, tagFilter]);

  const selectedGuestIds = useMemo(
    () =>
      Object.entries(decisions)
        .filter(([, decision]) => decision === 'yes')
        .map(([guestId]) => guestId),
    [decisions]
  );

  const inviteProjection = useMemo(() => {
    if (!workspace) return 0;
    return selectedShows.reduce((total, show) => {
      const countForShow = selectedGuestIds.filter((guestId) => {
        const guest = workspace.guests.find((g) => g.id === guestId);
        if (!guest) return false;
        if (collisionMap.has(guestId)) return false;
        if (guest.categoryTags.length === 0) return true;
        return guest.categoryTags.some((tag) =>
          show.tags.some((showTag) => showTag.toLowerCase() === tag.toLowerCase())
        );
      }).length;
      return total + countForShow;
    }, 0);
  }, [workspace, selectedShows, selectedGuestIds, collisionMap]);

  const totalOpenSlots = selectedShows.reduce((sum, show) => sum + show.openSlots, 0);
  const expectedAccepts = Math.round(inviteProjection * 0.5);
  const overfillRisk = expectedAccepts > totalOpenSlots;

  const toggleShow = (contentBlockId: string) => {
    setSelectedShowIds((prev) =>
      prev.includes(contentBlockId)
        ? prev.filter((id) => id !== contentBlockId)
        : [...prev, contentBlockId]
    );
  };

  const batchSelectByTag = (tag: string) => {
    if (!workspace) return;
    const matchingShows = workspace.shows
      .filter((show) => show.tags.some((t) => t.toLowerCase() === tag.toLowerCase()))
      .map((show) => show.contentBlockId);
    setSelectedShowIds(matchingShows);
  };

  const handleDecision = (guestId: string, decision: GuestDecision) => {
    setDecisions((prev) => ({ ...prev, [guestId]: decision }));
  };

  const handleSendInvites = async () => {
    if (selectedShowIds.length === 0 || selectedGuestIds.length === 0) return;
    setSendMessage('');
    startTransition(async () => {
      const result = await sendPhase1BatchInvites({
        ecosystem,
        host,
        senderAccount,
        contentBlockIds: selectedShowIds,
        guestIds: selectedGuestIds,
      });
      setSendMessage(
        `Sent ${result.sentCount} invites${result.skippedCount > 0 ? `, skipped ${result.skippedCount}` : ''}.`
      );
      setDecisions({});
      const next = await getPhase1InviteWorkspace({ ecosystem, host });
      setWorkspace(next);
    });
  };

  const handleRoster = async (inviteId: string) => {
    startTransition(async () => {
      await addInviteGuestToRoster(inviteId);
      const next = await getPhase1InviteWorkspace({ ecosystem, host });
      setWorkspace(next);
    });
  };

  const handleNoResponse = async (inviteId: string) => {
    startTransition(async () => {
      await markInviteNoResponse(inviteId);
      const next = await getPhase1InviteWorkspace({ ecosystem, host });
      setWorkspace(next);
    });
  };

  const handleFollowUp = async (inviteId: string) => {
    startTransition(async () => {
      await sendFollowUpForInvite(inviteId);
      const next = await getPhase1InviteWorkspace({ ecosystem, host });
      setWorkspace(next);
    });
  };

  if (loading || !workspace) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-[#0E61FC]" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end gap-3">
        <div>
          <p className="text-xs text-[var(--text-tertiary)]">Ecosystem</p>
          <select
            value={ecosystem}
            onChange={(e) => setEcosystem(e.target.value as EcosystemName)}
            className="mt-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-3 py-2 text-sm"
          >
            {workspace.ecosystems.map((eco) => (
              <option key={eco} value={eco}>
                {eco}
              </option>
            ))}
          </select>
        </div>
        <div>
          <p className="text-xs text-[var(--text-tertiary)]">Host</p>
          <select
            value={host}
            onChange={(e) => setHost(e.target.value)}
            className="mt-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-3 py-2 text-sm"
          >
            {workspace.hosts.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <p className="text-xs text-[var(--text-tertiary)]">Send From</p>
          <select
            value={senderAccount}
            onChange={(e) => setSenderAccount(e.target.value)}
            className="mt-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-3 py-2 text-sm"
          >
            {workspace.senderAccounts.map((account) => (
              <option key={account} value={account}>
                {account}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[340px,1fr]">
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-4">
          <p className="mb-3 text-sm font-semibold">Shows (This Week)</p>
          <div className="mb-3 flex flex-wrap gap-1">
            {allShowTags.map((tag) => (
              <button
                key={tag}
                onClick={() => batchSelectByTag(tag)}
                className="rounded-full border border-[var(--border-subtle)] px-2 py-0.5 text-xs hover:bg-[var(--bg-hover)]"
              >
                {tag}
              </button>
            ))}
          </div>
          <div className="space-y-2">
            {workspace.shows.map((show) => {
              const selected = selectedShowIds.includes(show.contentBlockId);
              return (
                <button
                  key={show.contentBlockId}
                  onClick={() => toggleShow(show.contentBlockId)}
                  className={`w-full rounded-lg border px-3 py-2 text-left transition-colors ${
                    selected
                      ? 'border-[#0E61FC] bg-[#0E61FC]/5'
                      : 'border-[var(--border-subtle)]'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: show.showColor }}
                    />
                    <span className="text-sm font-medium">{show.showName}</span>
                  </div>
                  <p className="mt-1 text-xs text-[var(--text-tertiary)]">
                    {formatShowDate(show.scheduledDate, show.scheduledTime)} |{' '}
                    {show.filledSlots}/{show.totalSlots} filled
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-4">
            <div className="mb-3 flex flex-wrap items-center gap-3">
              <p className="text-sm font-semibold">Guest Database</p>
              <select
                value={tagFilter}
                onChange={(e) => setTagFilter(e.target.value)}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg)] px-2 py-1 text-xs"
              >
                <option value="all">All tags</option>
                {Array.from(showTagSet).map((tag) => (
                  <option key={tag} value={tag}>
                    {tag}
                  </option>
                ))}
              </select>
              <select
                value={sortMode}
                onChange={(e) => setSortMode(e.target.value as SortMode)}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg)] px-2 py-1 text-xs"
              >
                <option value="followers">Sort: Follower Count</option>
                <option value="last_appearance">Sort: Last Appearance</option>
              </select>
            </div>
            <div className="max-h-[420px] overflow-y-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[var(--border-subtle)] text-xs text-[var(--text-tertiary)]">
                    <th className="py-2 text-left">Guest</th>
                    <th className="py-2 text-left">Tags</th>
                    <th className="py-2 text-left">Followers</th>
                    <th className="py-2 text-left">Collision</th>
                    <th className="py-2 text-left">Decision</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredGuests.map((guest) => {
                    const guestCollisions = collisionMap.get(guest.id) || [];
                    return (
                      <tr key={guest.id} className="border-b border-[var(--border-subtle)]">
                        <td className="py-2">
                          <p className="font-medium">{guest.name}</p>
                          <p className="text-xs text-[var(--text-tertiary)]">
                            {guest.xHandle || 'No handle'} | {guest.timezone || 'No timezone'}
                          </p>
                        </td>
                        <td className="py-2 text-xs">
                          {(guest.categoryTags || []).slice(0, 3).join(', ') || 'n/a'}
                        </td>
                        <td className="py-2">
                          {(guest.followerCount || 0).toLocaleString()}
                        </td>
                        <td className="py-2 text-xs">
                          {guestCollisions.length > 0 ? (
                            <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-amber-300">
                              {guestCollisions[0].ecosystem}
                            </span>
                          ) : (
                            <span className="text-[var(--text-tertiary)]">Clear</span>
                          )}
                        </td>
                        <td className="py-2">
                          <div className="flex gap-1">
                            <button
                              onClick={() => handleDecision(guest.id, 'yes')}
                              className={`rounded px-2 py-1 text-xs ${
                                decisions[guest.id] === 'yes'
                                  ? 'bg-emerald-500/20 text-emerald-300'
                                  : 'bg-[var(--bg-hover)]'
                              }`}
                            >
                              Yes
                            </button>
                            <button
                              onClick={() => handleDecision(guest.id, 'no')}
                              className={`rounded px-2 py-1 text-xs ${
                                decisions[guest.id] === 'no'
                                  ? 'bg-red-500/20 text-red-300'
                                  : 'bg-[var(--bg-hover)]'
                              }`}
                            >
                              No
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div
            className={`rounded-xl border p-4 ${
              overfillRisk ? 'border-amber-500/50 bg-amber-500/10' : 'border-[var(--border-subtle)]'
            }`}
          >
            <div className="flex items-start gap-2">
              {overfillRisk && <AlertTriangle className="mt-0.5 h-4 w-4 text-amber-300" />}
              <div>
                <p className="text-sm font-semibold">Capacity Check</p>
                <p className="text-sm text-[var(--text-secondary)]">
                  You&apos;re about to send {inviteProjection} invites across{' '}
                  {selectedShows.length} shows. At a 50% accept rate, expected accepts:
                  {` ${expectedAccepts}`} (open slots: {totalOpenSlots}).
                </p>
              </div>
            </div>
            <button
              onClick={handleSendInvites}
              disabled={isPending || selectedShows.length === 0 || selectedGuestIds.length === 0}
              className="mt-3 inline-flex items-center gap-2 rounded-lg bg-[#0E61FC] px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
            >
              {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              Send Invites
            </button>
            {sendMessage ? <p className="mt-2 text-xs text-[var(--text-tertiary)]">{sendMessage}</p> : null}
          </div>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-4">
          <p className="mb-2 text-sm font-semibold">Yes</p>
          {workspace.responseBuckets.yes.map((row) => (
            <div key={row.inviteId} className="mb-2 rounded-lg border border-[var(--border-subtle)] p-2">
              <p className="text-sm font-medium">{row.guestName}</p>
              <p className="text-xs text-[var(--text-tertiary)]">{row.showName}</p>
              <button
                onClick={() => handleRoster(row.inviteId)}
                className="mt-1 rounded bg-emerald-500/20 px-2 py-1 text-xs text-emerald-300"
              >
                Add to Roster
              </button>
            </div>
          ))}
        </div>
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-4">
          <p className="mb-2 text-sm font-semibold">No</p>
          {workspace.responseBuckets.no.map((row) => (
            <div key={row.inviteId} className="mb-2 rounded-lg border border-[var(--border-subtle)] p-2">
              <p className="text-sm font-medium">{row.guestName}</p>
              <p className="text-xs text-[var(--text-tertiary)]">{row.showName}</p>
            </div>
          ))}
        </div>
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-4">
          <p className="mb-2 text-sm font-semibold">No Response</p>
          {workspace.responseBuckets.noResponse.map((row) => (
            <div key={row.inviteId} className="mb-2 rounded-lg border border-[var(--border-subtle)] p-2">
              <p className="text-sm font-medium">{row.guestName}</p>
              <p className="text-xs text-[var(--text-tertiary)]">{row.showName}</p>
              <div className="mt-1 flex gap-1">
                <button
                  onClick={() => handleNoResponse(row.inviteId)}
                  className="rounded bg-[var(--bg-hover)] px-2 py-1 text-xs"
                >
                  Mark No Response
                </button>
                <button
                  onClick={() => handleFollowUp(row.inviteId)}
                  className="rounded bg-[#0E61FC]/20 px-2 py-1 text-xs text-[#86b5ff]"
                >
                  Follow Up
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-4">
        <div className="flex items-center gap-2">
          <Calendar className="h-4 w-4 text-[#0E61FC]" />
          <p className="text-sm font-semibold">Mid-Week Fill Rate Check</p>
        </div>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">
          You have {workspace.managerFillRate.totalShows} shows next week.{' '}
          {workspace.managerFillRate.fillRatePercent}% fill rate.{' '}
          {workspace.managerFillRate.fillRatePercent < 70
            ? 'Send more invites.'
            : 'Coverage looks healthy.'}
        </p>
      </div>
    </div>
  );
}
