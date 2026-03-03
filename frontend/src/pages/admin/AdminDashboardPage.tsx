import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Users, Store, Package, ShoppingCart, TrendingUp } from 'lucide-react';
import {
  useGetMarketplaceMetrics,
  useGetAllProducts,
  useGetAllStores,
  useDisableProduct,
  useDisableSeller,
} from '../../hooks/useQueries';
import { toast } from 'sonner';
import { Skeleton } from '@/components/ui/skeleton';

export default function AdminDashboardPage() {
  const { data: metrics, isLoading: metricsLoading } = useGetMarketplaceMetrics();
  const { data: products, isLoading: productsLoading } = useGetAllProducts();
  const { data: stores, isLoading: storesLoading } = useGetAllStores();
  const disableProduct = useDisableProduct();
  const disableSeller = useDisableSeller();

  const handleDisableProduct = async (productId: bigint) => {
    try {
      await disableProduct.mutateAsync(productId);
      toast.success('Product disabled');
    } catch (error: any) {
      toast.error(error.message || 'Failed to disable product');
    }
  };

  const handleDisableSeller = async (sellerId: any) => {
    try {
      await disableSeller.mutateAsync(sellerId);
      toast.success('Seller disabled');
    } catch (error: any) {
      toast.error(error.message || 'Failed to disable seller');
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Admin Dashboard</h1>

      {/* Metrics Cards */}
      <div className="grid md:grid-cols-5 gap-6 mb-8">
        {metricsLoading ? (
          Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-32" />
          ))
        ) : metrics ? (
          <>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Total Users</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-muted-foreground" />
                  <span className="text-2xl font-bold">{Number(metrics.totalUsers)}</span>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Total Sellers</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2">
                  <Store className="h-4 w-4 text-muted-foreground" />
                  <span className="text-2xl font-bold">{Number(metrics.totalSellers)}</span>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Total Products</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2">
                  <Package className="h-4 w-4 text-muted-foreground" />
                  <span className="text-2xl font-bold">{Number(metrics.totalProducts)}</span>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Active Products</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                  <span className="text-2xl font-bold">{Number(metrics.activeProducts)}</span>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Total Orders</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2">
                  <ShoppingCart className="h-4 w-4 text-muted-foreground" />
                  <span className="text-2xl font-bold">{Number(metrics.totalOrders)}</span>
                </div>
              </CardContent>
            </Card>
          </>
        ) : null}
      </div>

      {/* Tabs for Products and Sellers */}
      <Tabs defaultValue="products">
        <TabsList>
          <TabsTrigger value="products">Products</TabsTrigger>
          <TabsTrigger value="sellers">Sellers</TabsTrigger>
        </TabsList>

        <TabsContent value="products" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>All Products</CardTitle>
            </CardHeader>
            <CardContent>
              {productsLoading ? (
                <Skeleton className="h-64 w-full" />
              ) : products && products.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Price</TableHead>
                      <TableHead>Stock</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {products.map((product) => (
                      <TableRow key={product.id.toString()}>
                        <TableCell className="font-medium">{product.name}</TableCell>
                        <TableCell>{product.category}</TableCell>
                        <TableCell>${Number(product.price).toFixed(2)}</TableCell>
                        <TableCell>{Number(product.stock)}</TableCell>
                        <TableCell>
                          <Badge variant={product.isActive ? 'default' : 'destructive'}>
                            {product.isActive ? 'Active' : 'Disabled'}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {product.isActive && (
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={() => handleDisableProduct(product.id)}
                              disabled={disableProduct.isPending}
                            >
                              Disable
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <p className="text-center text-muted-foreground py-8">No products found</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="sellers" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>All Sellers</CardTitle>
            </CardHeader>
            <CardContent>
              {storesLoading ? (
                <Skeleton className="h-64 w-full" />
              ) : stores && stores.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Store Name</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {stores.map((store) => (
                      <TableRow key={store.id.toString()}>
                        <TableCell className="font-medium">{store.name}</TableCell>
                        <TableCell className="max-w-md truncate">{store.description}</TableCell>
                        <TableCell>
                          <Badge variant={store.isActive ? 'default' : 'destructive'}>
                            {store.isActive ? 'Active' : 'Disabled'}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {store.isActive && (
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={() => handleDisableSeller(store.sellerId)}
                              disabled={disableSeller.isPending}
                            >
                              Disable
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <p className="text-center text-muted-foreground py-8">No sellers found</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
