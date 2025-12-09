import { cn } from '@/lib/utils';

interface StatusBadgeProps {
  status: 'success' | 'pending' | 'error' | 'info';
  children: React.ReactNode;
  className?: string;
}

export const StatusBadge = ({ status, children, className }: StatusBadgeProps) => {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium',
        {
          'bg-primary/10 text-primary': status === 'success',
          'bg-accent/10 text-accent': status === 'pending',
          'bg-destructive/10 text-destructive': status === 'error',
          'bg-secondary/10 text-secondary': status === 'info',
        },
        className
      )}
    >
      <span
        className={cn('h-1.5 w-1.5 rounded-full', {
          'bg-primary': status === 'success',
          'bg-accent animate-pulse': status === 'pending',
          'bg-destructive': status === 'error',
          'bg-secondary': status === 'info',
        })}
      />
      {children}
    </span>
  );
};
