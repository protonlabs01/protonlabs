import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  PackageOpen,
  Plus,
  Search,
  Calendar,
  TrendingUp,
  Building2,
  User,
  X,
} from 'lucide-react';
import { inventoryService, InventoryReceipt } from '../../services/inventory.service';
import { Pagination } from '../../components/Pagination';
import { AdminLayout } from '../../components/AdminLayout';
import { Card, CardContent } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';

export function AdminInventoryReceiptsPage() {
  const navigate = useNavigate();
  const [receipts, setReceipts] = useState<InventoryReceipt[]>([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({
    page: 1,
    totalPages: 1,
    total: 0,
  });

  const [filters, setFilters] = useState({
    supplier: '',
    start_date: '',
    end_date: '',
  });

  useEffect(() => {
    loadReceipts();
  }, [pagination.page, filters]);

  const loadReceipts = async () => {
    setLoading(true);
    try {
      const response = await inventoryService.listInventoryReceipts({
        page: pagination.page,
        limit: 20,
        supplier: filters.supplier || undefined,
        start_date: filters.start_date || undefined,
        end_date: filters.end_date || undefined,
      });

      setReceipts(response.receipts || []);
      setPagination({
        page: response.pagination.page,
        totalPages: response.pagination.totalPages,
        total: response.pagination.total,
      });
    } catch (error) {
      console.error('Failed to load receipts:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key: string, value: string) => {
    setFilters({ ...filters, [key]: value });
    setPagination({ ...pagination, page: 1 }); // Reset to page 1
  };

  const clearFilters = () => {
    setFilters({
      supplier: '',
      start_date: '',
      end_date: '',
    });
    setPagination({ ...pagination, page: 1 });
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center py-20">
          <div className="inline-flex flex-col items-center gap-4">
            <div className="relative w-16 h-16">
              <div className="absolute inset-0 rounded-full border-4 border-teal-100"></div>
              <div className="absolute inset-0 rounded-full border-4 border-teal-500 border-t-transparent animate-spin"></div>
            </div>
            <p className="text-gray-600 font-medium">Loading receipts...</p>
          </div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="max-w-7xl mx-auto">
        {/* Page Header */}
        <div className="mb-6">
          <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-green-100 to-teal-100 rounded-lg flex items-center justify-center">
                <PackageOpen className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Inventory Receipts</h1>
                <p className="text-sm text-gray-600">View all inventory receiving transactions</p>
              </div>
            </div>
            <Button
              onClick={() => navigate('/admin/inventory/receive')}
              className="bg-gradient-to-r from-green-600 to-teal-600 hover:from-green-700 hover:to-teal-700"
            >
              <Plus className="w-4 h-4 mr-2" />
              Receive Inventory
            </Button>
          </div>
        </div>

        {/* Filters */}
        <Card className="shadow-lg mb-6 border-2 border-indigo-200">
          <CardContent className="p-6">
            <div className="flex items-center gap-2 mb-4">
              <Search className="w-5 h-5 text-indigo-600" />
              <h2 className="text-lg font-bold text-gray-900">Filters</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  <div className="flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-gray-500" />
                    Supplier
                  </div>
                </label>
                <Input
                  type="text"
                  value={filters.supplier}
                  onChange={(e) => handleFilterChange('supplier', e.target.value)}
                  placeholder="Search supplier..."
                  className="border-2 focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-gray-500" />
                    Start Date
                  </div>
                </label>
                <Input
                  type="date"
                  value={filters.start_date}
                  onChange={(e) => handleFilterChange('start_date', e.target.value)}
                  className="border-2 focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-gray-500" />
                    End Date
                  </div>
                </label>
                <Input
                  type="date"
                  value={filters.end_date}
                  onChange={(e) => handleFilterChange('end_date', e.target.value)}
                  className="border-2 focus:border-indigo-500"
                />
              </div>
            </div>

            <div className="mt-4 flex flex-wrap justify-between items-center gap-2">
              <Button
                onClick={clearFilters}
                variant="ghost"
                className="text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50"
              >
                <X className="w-4 h-4 mr-2" />
                Clear Filters
              </Button>
              <Badge variant="default" className="bg-gray-100 text-gray-700">
                {pagination.total} receipt(s) found
              </Badge>
            </div>
          </CardContent>
        </Card>

        {/* Receipts Table */}
        <Card className="shadow-lg">
          <CardContent className="p-0">
            {receipts.length === 0 ? (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Search className="w-8 h-8 text-gray-400" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-1">No receipts found</h3>
                <p className="text-sm text-gray-600 mb-4">Start receiving inventory to see transactions here</p>
                <Button
                  onClick={() => navigate('/admin/inventory/receive')}
                  className="bg-gradient-to-r from-green-600 to-teal-600 hover:from-green-700 hover:to-teal-700"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Receive Inventory
                </Button>
              </div>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                          Date
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                          Product
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                          Batch / Expiry
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                          Supplier
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                          Quantity
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                          Received By
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {receipts.map((receipt) => (
                        <tr key={receipt.id} className="hover:bg-gray-50 transition">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center gap-2">
                              <Calendar className="w-4 h-4 text-gray-400" />
                              <span className="text-sm font-medium text-gray-900">
                                {formatDate(receipt.received_date)}
                              </span>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="text-sm font-semibold text-gray-900">{receipt.product_name}</div>
                            <div className="text-xs text-gray-500">
                              <code className="font-mono bg-gray-100 px-1 py-0.5 rounded">
                                {receipt.sku}
                              </code>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900">{receipt.batch_number}</div>
                            {receipt.expiry_date && (
                              <div className="text-xs text-gray-500">
                                Exp: {formatDate(receipt.expiry_date)}
                              </div>
                            )}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center gap-2">
                              <div className="w-6 h-6 bg-gradient-to-br from-blue-100 to-indigo-100 rounded flex items-center justify-center flex-shrink-0">
                                <Building2 className="w-3 h-3 text-blue-600" />
                              </div>
                              <span className="text-sm text-gray-900">{receipt.supplier_name}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <Badge variant="success" className="flex items-center gap-1 w-fit">
                              <TrendingUp className="w-3 h-3" />
                              +{receipt.quantity_received}
                            </Badge>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center gap-2">
                              <div className="w-6 h-6 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full flex items-center justify-center flex-shrink-0">
                                <User className="w-3 h-3 text-gray-600" />
                              </div>
                              <span className="text-sm text-gray-600">{receipt.created_by_email}</span>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {pagination.totalPages > 1 && (
                  <div className="p-4 border-t">
                    <Pagination
                      currentPage={pagination.page}
                      totalPages={pagination.totalPages}
                      onPageChange={(page) => setPagination({ ...pagination, page })}
                    />
                  </div>
                )}
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
