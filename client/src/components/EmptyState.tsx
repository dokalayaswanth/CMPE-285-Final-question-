import type { ReactNode } from 'react';

interface EmptyStateProps {
  title: string;
  message: string;
  action?: ReactNode;
}

export function EmptyState({ title, message, action }: EmptyStateProps) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
      <h3 className="text-lg font-semibold text-white">{title}</h3>
      <p className="max-w-xs text-sm text-white/65">{message}</p>
      {action}
    </div>
  );
}
