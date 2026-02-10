import {
  Send,
  MessageSquare,
  MessageCircle,
  Mail,
  Phone,
  MapPin,
} from 'lucide-react';
import { formatRelative } from '@/lib/utils';

interface Activity {
  id: string;
  type: string;
  content: string;
  userName: string;
  createdAt: Date | string;
}

interface ActivityFeedProps {
  activities: Activity[];
}

const TYPE_CONFIG: Record<string, { icon: typeof Send; color: string }> = {
  invite_sent: { icon: Send, color: 'text-[#0E61FC] bg-[#0E61FC]/10' },
  invite_response: { icon: MessageSquare, color: 'text-[#22c55e] bg-[#22c55e]/10' },
  dm: { icon: MessageCircle, color: 'text-[#a78bfa] bg-[#a78bfa]/10' },
  email: { icon: Mail, color: 'text-[#fbbf24] bg-[#fbbf24]/10' },
  call: { icon: Phone, color: 'text-[#34d399] bg-[#34d399]/10' },
  conference_meetup: { icon: MapPin, color: 'text-[#fb7185] bg-[#fb7185]/10' },
  comment: { icon: MessageSquare, color: 'text-[#a1a1aa] bg-[#a1a1aa]/10' },
};

export function ActivityFeed({ activities }: ActivityFeedProps) {
  if (activities.length === 0) {
    return (
      <p className="py-8 text-center text-sm text-[var(--text-tertiary)]">
        No activity yet.
      </p>
    );
  }

  return (
    <div className="relative">
      {/* Vertical line */}
      <div className="absolute left-[17px] top-2 bottom-2 w-px bg-[var(--border-subtle)]" />

      <div className="space-y-0">
        {activities.map((activity) => {
          const config = TYPE_CONFIG[activity.type] || TYPE_CONFIG.comment;
          const Icon = config.icon;
          const [iconColor, iconBg] = config.color.split(' ');

          return (
            <div key={activity.id} className="relative flex gap-3 py-3 px-1">
              {/* Icon */}
              <div
                className={`relative z-10 flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-full ${iconBg}`}
              >
                <Icon className={`h-4 w-4 ${iconColor}`} />
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0 pt-1">
                <p className="text-sm text-[var(--text-secondary)]">
                  {activity.content}
                </p>
                <p className="mt-0.5 text-xs text-[var(--text-tertiary)]">
                  {activity.userName} &middot;{' '}
                  {formatRelative(activity.createdAt)}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
