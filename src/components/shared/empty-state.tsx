import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyState({ icon: Icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-zinc-800 px-6 py-16">
      <Icon className="mb-4 h-12 w-12 text-zinc-600" strokeWidth={1.5} />
      <h3 className="mb-1 text-lg font-semibold text-white">{title}</h3>
      <p className="mb-6 max-w-sm text-center text-sm text-zinc-400">{description}</p>
      {action && <div>{action}</div>}
    </div>
  );
}
