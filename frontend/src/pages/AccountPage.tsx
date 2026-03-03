import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Heart, Clock, MapPin } from 'lucide-react';
import { Link } from '@tanstack/react-router';
import { useGetCallerUserProfile } from '../hooks/useQueries';

export default function AccountPage() {
  const { data: userProfile } = useGetCallerUserProfile();

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">My Account</h1>

      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Heart className="h-5 w-5" />
              Wishlist
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-4">
              {userProfile?.wishlist.length || 0} saved items
            </p>
            <Button asChild>
              <Link to="/wishlist">View Wishlist</Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Recently Viewed
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-4">
              {userProfile?.recentlyViewed.length || 0} recently viewed products
            </p>
            <Button asChild>
              <Link to="/recently-viewed">View History</Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="h-5 w-5" />
              Saved Addresses
            </CardTitle>
          </CardHeader>
          <CardContent>
            {userProfile?.savedAddresses && userProfile.savedAddresses.length > 0 ? (
              <div className="space-y-2">
                {userProfile.savedAddresses.map((address, index) => (
                  <div key={index} className="p-3 border rounded">
                    {address}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground">No saved addresses yet</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
