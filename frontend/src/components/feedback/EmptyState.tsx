import { Button } from '@/components/ui/button';
import { Link } from '@tanstack/react-router';

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  actionTo?: string;
  illustration?: string;
}

export default function EmptyState({
  title,
  description,
  actionLabel,
  actionTo,
  illustration,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      {illustration && (
        <img
          src={illustration}
          alt={title}
          className="w-full max-w-md mb-8 opacity-80"
        />
      )}
      <h3 className="text-2xl font-semibold mb-2">{title}</h3>
      <p className="text-muted-foreground mb-6 max-w-md">{description}</p>
      {actionLabel && actionTo && (
        <Button asChild>
          <Link to={actionTo}>{actionLabel}</Link>
        </Button>
      )}
    </div>
  );
}
