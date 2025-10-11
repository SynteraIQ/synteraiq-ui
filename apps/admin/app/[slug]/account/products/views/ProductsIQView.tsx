'use client';

import { IQPanelView } from '@synteraiq/design-system/components/iq-panel';
import { Header } from '@synteraiq/design-system';
import { Button, Card, CardContent, CardHeader, CardTitle, CardDescription } from '@synteraiq/design-system';
import { Package, Check, AlertCircle } from 'lucide-react';
import { useAuth } from '@/src/providers/AuthContext';
import { useAccountProducts } from '@/src/hooks/useAccountProducts';
import { HeaderWithContext } from '@/src/ui/HeaderWithContext/HeaderWithContext';
import { PERMISSIONS } from '@synteraiq/compliance-iq';
import { tokens } from '@/src/ui/styles/tokens';
import { useState } from 'react';
import { toast } from 'sonner';

const ProductsIQViewComponent = () => {
  const { user } = useAuth();
  const accountId = user?.account_id;
  
  const {
    allProducts,
    entitledModules,
    isLoading,
    error,
    addProduct,
    removeProduct,
  } = useAccountProducts(accountId);

  const [actionInProgress, setActionInProgress] = useState<string | null>(null);

  const isEntitled = (moduleId: string) => {
    return entitledModules.some(ent => ent.module_id === moduleId);
  };

  const handleToggleProduct = async (moduleId: string, isCurrentlyEntitled: boolean) => {
    setActionInProgress(moduleId);
    try {
      if (isCurrentlyEntitled) {
        await removeProduct(moduleId);
        toast.success('Product removed successfully');
      } else {
        await addProduct(moduleId);
        toast.success('Product added successfully');
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to update product');
    } finally {
      setActionInProgress(null);
    }
  };

  const quickActions = [
    {
      id: 'refresh-products',
      label: 'Refresh Products',
      icon: <Package className="h-3.5 w-3.5" />,
      onClick: () => window.location.reload(),
    },
  ];

  return (
    <IQPanelView
      inputPlaceholder="Ask about products and entitlements..."
      quickActions={quickActions}
      showChat={true}
    >
      <div className={tokens.layout.pagePadding}>
        <div className={tokens.layout.container}>
          {/* Header */}
          <HeaderWithContext />
          <Header title="Products" />

          {/* Error State */}
          {error && (
            <Card className="border-destructive/50 bg-destructive/10">
              <CardContent className="pt-6">
                <div className="flex items-center gap-2 text-destructive">
                  <AlertCircle className="h-5 w-5" />
                  <span>{error}</span>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Loading State */}
          {isLoading && !error && (
            <div className="py-12 text-center text-muted-foreground">
              Loading products...
            </div>
          )}

          {/* Products Grid */}
          {!isLoading && !error && (
            <div className="space-y-6">
              {/* Standard Products Section */}
              {allProducts.filter(p => p.type === 'product').length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold mb-3">Standard Products</h3>
                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {allProducts.filter(p => p.type === 'product').map(product => {
                      const entitled = isEntitled(product.module_id);
                      const isProcessing = actionInProgress === product.module_id;

                      return (
                        <Card key={product.module_id} className="relative overflow-hidden">
                          {entitled && (
                            <div className="absolute top-2 right-2">
                              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-green-500/10">
                                <Check className="h-4 w-4 text-green-600" />
                              </div>
                            </div>
                          )}
                          
                          <CardHeader>
                            <div className="flex items-center gap-3">
                              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                                <Package className="h-5 w-5 text-primary" />
                              </div>
                              <div>
                                <CardTitle className="text-base">{product.name}</CardTitle>
                                <div className="text-xs text-muted-foreground capitalize">
                                  {product.category}
                                </div>
                              </div>
                            </div>
                          </CardHeader>
                          
                          <CardContent className="space-y-4">
                            <CardDescription className="text-sm">
                              {product.description || 'No description available'}
                            </CardDescription>
                            
                            <Button
                              variant={entitled ? 'outline' : 'default'}
                              size="sm"
                              className="w-full"
                              onClick={() => handleToggleProduct(product.module_id, entitled)}
                              disabled={isProcessing}
                            >
                              {isProcessing 
                                ? 'Processing...' 
                                : entitled 
                                  ? 'Remove Product' 
                                  : 'Add Product'
                              }
                            </Button>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Custom Modules Section */}
              {allProducts.filter(p => p.type === 'custom').length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold mb-3">Custom Automations</h3>
                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {allProducts.filter(p => p.type === 'custom').map(product => {
                const entitled = isEntitled(product.module_id);
                const isProcessing = actionInProgress === product.module_id;

                return (
                  <Card key={product.module_id} className="relative overflow-hidden">
                    {entitled && (
                      <div className="absolute top-2 right-2">
                        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-green-500/10">
                          <Check className="h-4 w-4 text-green-600" />
                        </div>
                      </div>
                    )}
                    
                    <CardHeader>
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                          <Package className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                          <CardTitle className="text-base">{product.name}</CardTitle>
                          <div className="text-xs text-muted-foreground capitalize">
                            {product.category}
                          </div>
                        </div>
                      </div>
                    </CardHeader>
                    
                    <CardContent className="space-y-4">
                      <CardDescription className="text-sm">
                        {product.description || 'No description available'}
                      </CardDescription>
                      
                      <Button
                        variant={entitled ? 'outline' : 'default'}
                        size="sm"
                        className="w-full"
                        onClick={() => handleToggleProduct(product.module_id, entitled)}
                        disabled={isProcessing}
                      >
                        {isProcessing 
                          ? 'Processing...' 
                          : entitled 
                            ? 'Remove Product' 
                            : 'Add Product'
                        }
                      </Button>
                    </CardContent>
                  </Card>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

          {/* Empty State */}
          {!isLoading && !error && allProducts.length === 0 && (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Package className="mb-4 h-12 w-12 text-muted-foreground/50" />
                <h3 className="mb-2 text-lg font-semibold">No Products Available</h3>
                <p className="text-sm text-muted-foreground">
                  There are no products available at this time.
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </IQPanelView>
  );
};

// Export with basic permission check
// TODO: Add proper permission HOC if needed
export const ProductsIQView = ProductsIQViewComponent;

