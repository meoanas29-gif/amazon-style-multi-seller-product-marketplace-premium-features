import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Plus, Edit, Eye, EyeOff } from 'lucide-react';
import { useGetProductsForStore, usePublishProduct, useUnpublishProduct } from '../../hooks/useQueries';
import { useInternetIdentity } from '../../hooks/useInternetIdentity';
import ProductEditorDialog from '../../components/seller/ProductEditorDialog';
import { toast } from 'sonner';
import type { Product } from '../../backend';

export default function SellerProductsPage() {
  const { identity } = useInternetIdentity();
  const principal = identity?.getPrincipal();
  const { data: products, isLoading } = useGetProductsForStore(principal!);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const publishProduct = usePublishProduct();
  const unpublishProduct = useUnpublishProduct();

  const handleTogglePublish = async (product: Product) => {
    try {
      if (product.isPublished) {
        await unpublishProduct.mutateAsync(product.id);
        toast.success('Product unpublished');
      } else {
        await publishProduct.mutateAsync(product.id);
        toast.success('Product published');
      }
    } catch (error: any) {
      toast.error(error.message || 'Failed to update product');
    }
  };

  if (!principal) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center py-8">Please login to view your products</div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold">My Products</h1>
        <Button onClick={() => setIsCreating(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Add Product
        </Button>
      </div>

      {isLoading ? (
        <div className="text-center py-8">Loading...</div>
      ) : products && products.length > 0 ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((product) => (
            <Card key={product.id.toString()}>
              <CardContent className="p-4">
                <img
                  src={product.imageUrl || '/assets/generated/empty-search.dim_1200x800.png'}
                  alt={product.name}
                  className="w-full aspect-square object-cover rounded mb-4"
                />
                <h3 className="font-semibold mb-2">{product.name}</h3>
                <div className="flex items-center gap-2 mb-4">
                  <Badge variant={product.isPublished ? 'default' : 'secondary'}>
                    {product.isPublished ? 'Published' : 'Draft'}
                  </Badge>
                  <Badge variant="outline">Stock: {Number(product.stock)}</Badge>
                </div>
                <p className="text-lg font-bold mb-4">${Number(product.price).toFixed(2)}</p>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => setEditingProduct(product)}
                  >
                    <Edit className="h-4 w-4 mr-2" />
                    Edit
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleTogglePublish(product)}
                    disabled={publishProduct.isPending || unpublishProduct.isPending}
                  >
                    {product.isPublished ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <p className="text-muted-foreground mb-4">No products yet</p>
          <Button onClick={() => setIsCreating(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Create Your First Product
          </Button>
        </div>
      )}

      <ProductEditorDialog
        open={isCreating}
        onOpenChange={setIsCreating}
        product={null}
      />

      <ProductEditorDialog
        open={!!editingProduct}
        onOpenChange={(open) => !open && setEditingProduct(null)}
        product={editingProduct}
      />
    </div>
  );
}
