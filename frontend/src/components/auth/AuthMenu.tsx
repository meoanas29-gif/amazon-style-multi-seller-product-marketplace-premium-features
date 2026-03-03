import { useInternetIdentity } from '../../hooks/useInternetIdentity';
import { useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { User, LogOut, Settings, Package } from 'lucide-react';
import { useGetCallerUserProfile } from '../../hooks/useQueries';
import { Link } from '@tanstack/react-router';
import ProfileSetupDialog from './ProfileSetupDialog';

interface AuthMenuProps {
  mobile?: boolean;
  onAction?: () => void;
}

export default function AuthMenu({ mobile = false, onAction }: AuthMenuProps) {
  const { login, clear, loginStatus, identity } = useInternetIdentity();
  const queryClient = useQueryClient();
  const { data: userProfile, isLoading: profileLoading, isFetched } = useGetCallerUserProfile();

  const isAuthenticated = !!identity;
  const disabled = loginStatus === 'logging-in';

  const handleAuth = async () => {
    if (isAuthenticated) {
      await clear();
      queryClient.clear();
      onAction?.();
    } else {
      try {
        await login();
        onAction?.();
      } catch (error: any) {
        console.error('Login error:', error);
        if (error.message === 'User is already authenticated') {
          await clear();
          setTimeout(() => login(), 300);
        }
      }
    }
  };

  const showProfileSetup = isAuthenticated && !profileLoading && isFetched && userProfile === null;

  const displayName = userProfile?.name || (identity ? `${identity.getPrincipal().toString().slice(0, 8)}...` : 'Guest');

  if (mobile) {
    return (
      <>
        {isAuthenticated ? (
          <div className="flex flex-col gap-2">
            <div className="px-2 py-1.5 text-sm font-medium">
              {displayName}
            </div>
            <Button variant="outline" onClick={handleAuth} disabled={disabled} className="w-full justify-start">
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </Button>
          </div>
        ) : (
          <Button onClick={handleAuth} disabled={disabled} className="w-full">
            {disabled ? 'Logging in...' : 'Login'}
          </Button>
        )}
        <ProfileSetupDialog open={showProfileSetup} />
      </>
    );
  }

  if (!isAuthenticated) {
    return (
      <Button onClick={handleAuth} disabled={disabled} size="sm">
        {disabled ? 'Logging in...' : 'Login'}
      </Button>
    );
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="sm">
            <User className="h-4 w-4 mr-2" />
            {displayName}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuLabel>My Account</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem asChild>
            <Link to="/account">
              <Settings className="h-4 w-4 mr-2" />
              Settings
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link to="/orders">
              <Package className="h-4 w-4 mr-2" />
              Orders
            </Link>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={handleAuth} disabled={disabled}>
            <LogOut className="h-4 w-4 mr-2" />
            Logout
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <ProfileSetupDialog open={showProfileSetup} />
    </>
  );
}
