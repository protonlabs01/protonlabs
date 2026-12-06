import { useState, useEffect } from 'react';
import {
  DollarSign,
  Search,
  Calendar,
  CheckCircle,
  Clock,
  AlertTriangle,
  FileText,
  TrendingUp,
  Filter,
  X,
  Eye
} from 'lucide-react';
import { AdminLayout } from '../../components/AdminLayout';
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { Input } from '../../components/ui/input';
import { Select } from '../../components/ui/select';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';

interface Invoice {
  id: number;
  invoice_number: string;
  order_number: string;
  customer_name: string;
  customer_id: number;
  invoice_date: string;
  due_date: string;
  total: number;
  amount_paid: number;
  payment_status: 'unpaid' | 'paid';
  paid_at: string | null;
  created_at: string;
}

export function AdminPaymentsPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showFilters, setShowFilters] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchInvoices();
  }, [statusFilter]);

  const fetchInvoices = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (statusFilter !== 'all') {
        params.append('payment_status', statusFilter);
      }

      const response = await fetch(`/api/admin/payments/invoices?${params}`, {
        credentials: 'include',
      });

      if (!response.ok) throw new Error('Failed to fetch invoices');

      const data = await response.json();
      setInvoices(data.invoices || []);
    } catch (error) {
      console.error('Failed to fetch invoices:', error);
      toast.error('Failed to load invoices');
    } finally {
      setLoading(false);
    }
  };

  const filteredInvoices = invoices.filter((invoice) => {
    const query = searchQuery.toLowerCase();
    return (
      invoice.invoice_number.toLowerCase().includes(query) ||
      invoice.order_number.toLowerCase().includes(query) ||
      invoice.customer_name.toLowerCase().includes(query)
    );
  });

  const getStatusBadge = (status: string, dueDate: string) => {
    const isOverdue = status === 'unpaid' && new Date(dueDate) < new Date();

    if (status === 'paid') {
      return (
        <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 font-medium">
          <CheckCircle className="w-3 h-3 mr-1" />
          Paid
        </Badge>
      );
    }

    if (isOverdue) {
      return (
        <Badge className="bg-red-50 text-red-700 border-red-200 font-medium">
          <AlertTriangle className="w-3 h-3 mr-1" />
          Overdue
        </Badge>
      );
    }

    return (
      <Badge className="bg-amber-50 text-amber-700 border-amber-200 font-medium">
        <Clock className="w-3 h-3 mr-1" />
        Pending
      </Badge>
    );
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2,
    }).format(amount);
  };

  const isOverdue = (dueDate: string, status: string) => {
    return status === 'unpaid' && new Date(dueDate) < new Date();
  };

  const getDaysOverdue = (dueDate: string) => {
    const days = Math.floor((new Date().getTime() - new Date(dueDate).getTime()) / (1000 * 60 * 60 * 24));
    return days;
  };

  const totalUnpaid = invoices
    .filter((inv) => inv.payment_status === 'unpaid')
    .reduce((sum, inv) => sum + inv.total, 0);

  const totalOverdue = invoices
    .filter((inv) => isOverdue(inv.due_date, inv.payment_status))
    .reduce((sum, inv) => sum + inv.total, 0);

  const overdueCount = invoices.filter((inv) => isOverdue(inv.due_date, inv.payment_status)).length;

  const totalPaidThisMonth = invoices
    .filter(
      (inv) =>
        inv.payment_status === 'paid' &&
        inv.paid_at &&
        new Date(inv.paid_at).getMonth() === new Date().getMonth() &&
        new Date(inv.paid_at).getFullYear() === new Date().getFullYear()
    )
    .reduce((sum, inv) => sum + inv.total, 0);

  const averageDaysToPay = (() => {
    const paidInvoices = invoices.filter((inv) => inv.payment_status === 'paid' && inv.paid_at);
    if (paidInvoices.length === 0) return 0;

    const totalDays = paidInvoices.reduce((sum, inv) => {
      const days = Math.floor(
        (new Date(inv.paid_at!).getTime() - new Date(inv.invoice_date).getTime()) / (1000 * 60 * 60 * 24)
      );
      return sum + days;
    }, 0);

    return Math.round(totalDays / paidInvoices.length);
  })();

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-teal-500 to-indigo-600 rounded-lg">
                <FileText className="w-7 h-7 text-white" />
              </div>
              Payments & Invoices
            </h1>
            <p className="text-gray-600 mt-2">Manage credit payments and track outstanding invoices</p>
          </div>
          <Button
            onClick={() => setShowFilters(!showFilters)}
            variant="outline"
            className="gap-2"
          >
            <Filter className="w-4 h-4" />
            Filters
          </Button>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="border-l-4 border-l-amber-500 hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Total Outstanding</CardTitle>
              <div className="p-2 bg-amber-50 rounded-lg">
                <Clock className="h-5 w-5 text-amber-600" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-gray-900">{formatCurrency(totalUnpaid)}</div>
              <div className="flex items-center gap-2 mt-2">
                <Badge variant="outline" className="text-xs">
                  {invoices.filter((inv) => inv.payment_status === 'unpaid').length} invoices
                </Badge>
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-red-500 hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Overdue Amount</CardTitle>
              <div className="p-2 bg-red-50 rounded-lg">
                <AlertTriangle className="h-5 w-5 text-red-600" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-red-600">{formatCurrency(totalOverdue)}</div>
              <div className="flex items-center gap-2 mt-2">
                <Badge variant="outline" className="text-xs text-red-600 border-red-200">
                  {overdueCount} overdue
                </Badge>
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-emerald-500 hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Collected This Month</CardTitle>
              <div className="p-2 bg-emerald-50 rounded-lg">
                <TrendingUp className="h-5 w-5 text-emerald-600" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-emerald-600">{formatCurrency(totalPaidThisMonth)}</div>
              <p className="text-xs text-gray-600 mt-2">
                {new Date().toLocaleString('en-IN', { month: 'long', year: 'numeric' })}
              </p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-indigo-500 hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Avg. Days to Pay</CardTitle>
              <div className="p-2 bg-indigo-50 rounded-lg">
                <Calendar className="h-5 w-5 text-indigo-600" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-indigo-600">{averageDaysToPay}</div>
              <p className="text-xs text-gray-600 mt-2">days on average</p>
            </CardContent>
          </Card>
        </div>

        {/* Filters - Collapsible */}
        {showFilters && (
          <Card className="border-teal-200">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2">
                  <Filter className="w-5 h-5 text-teal-600" />
                  <h3 className="font-semibold text-gray-900 text-lg">Filters</h3>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowFilters(false)}
                  className="h-8 w-8 p-0"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Search Invoices
                  </label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <Input
                      type="text"
                      placeholder="Invoice, order, or customer..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10 h-[42px] text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Payment Status
                  </label>
                  <Select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="h-[42px] text-sm"
                  >
                    <option value="all">All Status</option>
                    <option value="unpaid">Unpaid</option>
                    <option value="paid">Paid</option>
                  </Select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    &nbsp;
                  </label>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setSearchQuery('');
                      setStatusFilter('all');
                    }}
                    className="w-full h-[42px] text-sm"
                  >
                    <X className="w-4 h-4 mr-2" />
                    Clear All
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Invoices Table */}
        <Card>
          <CardHeader className="border-b bg-gray-50">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-teal-600" />
                Invoice List
              </CardTitle>
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="text-sm">
                  {filteredInvoices.length} invoices
                </Badge>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b-2 border-gray-200">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Invoice Details
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Customer
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Dates
                    </th>
                    <th className="px-6 py-4 text-right text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Amount
                    </th>
                    <th className="px-6 py-4 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-4 text-right text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {loading ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-12 text-center">
                        <div className="flex flex-col items-center gap-3">
                          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600"></div>
                          <p className="text-gray-500">Loading invoices...</p>
                        </div>
                      </td>
                    </tr>
                  ) : filteredInvoices.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-12 text-center">
                        <div className="flex flex-col items-center gap-3">
                          <FileText className="w-12 h-12 text-gray-300" />
                          <div>
                            <p className="text-gray-900 font-medium">No invoices found</p>
                            <p className="text-gray-500 text-sm mt-1">
                              {searchQuery || statusFilter !== 'all'
                                ? 'Try adjusting your filters'
                                : 'Invoices will appear here when credit orders are placed'}
                            </p>
                          </div>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    filteredInvoices.map((invoice) => {
                      const overdueBy = isOverdue(invoice.due_date, invoice.payment_status)
                        ? getDaysOverdue(invoice.due_date)
                        : 0;

                      return (
                        <tr
                          key={invoice.id}
                          className="hover:bg-gray-50 transition-colors cursor-pointer"
                          onClick={() => navigate(`/admin/payments/record/${invoice.id}`)}
                        >
                          <td className="px-6 py-4">
                            <div className="flex flex-col">
                              <span className="text-sm font-semibold text-gray-900">
                                {invoice.invoice_number}
                              </span>
                              <span className="text-xs text-gray-500 mt-1">
                                Order: {invoice.order_number}
                              </span>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="text-sm font-medium text-gray-900">{invoice.customer_name}</div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex flex-col text-sm">
                              <div className="flex items-center gap-2 text-gray-600">
                                <Calendar className="w-3 h-3" />
                                <span className="text-xs">Issued:</span>
                                <span className="font-medium">{formatDate(invoice.invoice_date)}</span>
                              </div>
                              <div
                                className={`flex items-center gap-2 mt-1 ${
                                  isOverdue(invoice.due_date, invoice.payment_status)
                                    ? 'text-red-600'
                                    : 'text-gray-600'
                                }`}
                              >
                                <Clock className="w-3 h-3" />
                                <span className="text-xs">Due:</span>
                                <span className="font-medium">{formatDate(invoice.due_date)}</span>
                                {overdueBy > 0 && (
                                  <Badge variant="outline" className="ml-1 text-xs bg-red-50 text-red-600 border-red-200">
                                    {overdueBy}d overdue
                                  </Badge>
                                )}
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <div className="flex flex-col items-end">
                              <span className="text-lg font-bold text-gray-900">
                                {formatCurrency(invoice.total)}
                              </span>
                              {invoice.amount_paid > 0 && invoice.payment_status === 'unpaid' && (
                                <span className="text-xs text-emerald-600 mt-1">
                                  Paid: {formatCurrency(invoice.amount_paid)}
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="px-6 py-4 text-center">
                            {getStatusBadge(invoice.payment_status, invoice.due_date)}
                          </td>
                          <td className="px-6 py-4 text-right">
                            <div className="flex items-center justify-end gap-2">
                              {invoice.payment_status === 'unpaid' ? (
                                <Button
                                  size="sm"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    navigate(`/admin/payments/record/${invoice.id}`);
                                  }}
                                  className="bg-teal-600 hover:bg-teal-700"
                                >
                                  <DollarSign className="w-4 h-4 mr-1" />
                                  Record Payment
                                </Button>
                              ) : (
                                <div className="flex items-center gap-2">
                                  <Badge className="bg-emerald-100 text-emerald-800 border-emerald-200">
                                    <CheckCircle className="w-3 h-3 mr-1" />
                                    Paid on {formatDate(invoice.paid_at!)}
                                  </Badge>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      navigate(`/admin/payments/record/${invoice.id}`);
                                    }}
                                  >
                                    <Eye className="w-4 h-4" />
                                  </Button>
                                </div>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
