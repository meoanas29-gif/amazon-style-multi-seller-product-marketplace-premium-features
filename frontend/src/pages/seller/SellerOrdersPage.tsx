import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Package } from 'lucide-react';
import { useGetSellerOrders } from '../../hooks/useQueries';
import { Skeleton } from '@/components/ui/skeleton';

export default function SellerOrdersPage() {
  const { data: orders, isLoading } = useGetSellerOrders();

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">Seller Orders</h1>
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-32 w-full" />
          ))}
        </div>
      </div>
    );
  }

  if (!orders || orders.length === 0) {
    return (
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">Seller Orders</h1>
        <div className="text-center py-12">
          <p className="text-muted-foreground">No orders containing your products yet</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Seller Orders</h1>

      <div className="space-y-4">
        {orders.map((order) => {
          const orderDate = new Date(Number(order.timestamp) / 1000000);
          return (
            <Card key={order.id.toString()}>
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <Package className="h-5 w-5" />
                      <h3 className="font-semibold">Order #{order.id.toString()}</h3>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Placed on {orderDate.toLocaleDateString()}
                    </p>
                  </div>
                  <Badge>{order.status}</Badge>
                </div>
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">
                    {order.items.length} item{order.items.length !== 1 ? 's' : ''}
                  </p>
                  <p className="font-semibold text-lg">
                    ${Number(order.totalAmount).toFixed(2)}
                  </p>
                  <p className="text-sm">
                    <span className="text-muted-foreground">Shipping to:</span> {order.shippingAddress}
                  </p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
