import { type ReactNode } from 'react';
import { useGetCallerUserProfile } from '../../hooks/useQueries';
import { useInternetIdentity } from '../../hooks/useInternetIdentity';
import AccessDeniedScreen from '../auth/AccessDeniedScreen';
import { Skeleton } from '@/components/ui/skeleton';

interface SellerOnlyProps {
  children: ReactNode;
}

export function SellerOnly({ children }: SellerOnlyProps) {
  const { identity } = useInternetIdentity();
  const { data: userProfile, isLoading } = useGetCallerUserProfile();

  if (!identity) {
    return <AccessDeniedScreen message="Please login to access the seller dashboard." />;
  }

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!userProfile?.isSeller) {
    return <AccessDeniedScreen message="You must be a registered seller to access this area." />;
  }

  return <>{children}</>;
}
