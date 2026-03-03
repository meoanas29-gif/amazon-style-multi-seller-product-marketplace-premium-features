import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useBecomeSeller } from '../../hooks/useQueries';
import { toast } from 'sonner';
import { useInternetIdentity } from '../../hooks/useInternetIdentity';

export default function SellerOnboardingPage() {
  const navigate = useNavigate();
  const { identity } = useInternetIdentity();
  const [storeName, setStoreName] = useState('');
  const [storeDescription, setStoreDescription] = useState('');
  const becomeSeller = useBecomeSeller();

  if (!identity) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Card>
          <CardContent className="p-8 text-center">
            <h2 className="text-2xl font-bold mb-4">Please Login</h2>
            <p className="text-muted-foreground mb-6">You need to be logged in to become a seller</p>
            <Button>Login</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!storeName.trim() || !storeDescription.trim()) {
      toast.error('Please fill in all fields');
      return;
    }

    try {
      await becomeSeller.mutateAsync({
        storeName: storeName.trim(),
        storeDescription: storeDescription.trim(),
      });
      toast.success('Store created successfully!');
      navigate({ to: '/seller' });
    } catch (error: any) {
      toast.error(error.message || 'Failed to create store');
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-2xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle>Become a Seller</CardTitle>
            <CardDescription>
              Create your store and start selling to thousands of customers
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="storeName">Store Name *</Label>
                <Input
                  id="storeName"
                  value={storeName}
                  onChange={(e) => setStoreName(e.target.value)}
                  placeholder="My Awesome Store"
                  required
                />
              </div>
              <div>
                <Label htmlFor="storeDescription">Store Description *</Label>
                <Textarea
                  id="storeDescription"
                  value={storeDescription}
                  onChange={(e) => setStoreDescription(e.target.value)}
                  placeholder="Tell customers about your store..."
                  rows={4}
                  required
                />
              </div>
              <Button type="submit" className="w-full" disabled={becomeSeller.isPending}>
                {becomeSeller.isPending ? 'Creating Store...' : 'Create Store'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
