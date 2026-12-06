import React, { useState } from 'react';
import { toast } from '../../lib/toast';
import {
  Upload,
  Download,
  FileText,
  CheckCircle,
  XCircle,
  AlertTriangle,
  RefreshCw,
  Info,
} from 'lucide-react';
import { bulkService, BulkImportResult } from '../../services/bulk.service';
import { AdminLayout } from '../../components/AdminLayout';
import { Card, CardContent } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { Button } from '../../components/ui/button';

export const BulkOperationsPage: React.FC = () => {
  const [importFile, setImportFile] = useState<File | null>(null);
  const [updateFile, setUpdateFile] = useState<File | null>(null);
  const [importResult, setImportResult] = useState<BulkImportResult | null>(null);
  const [updateResult, setUpdateResult] = useState<BulkImportResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleImport = async () => {
    if (!importFile) return;

    setLoading(true);
    setError(null);
    setImportResult(null);

    try {
      const result = await bulkService.importProducts(importFile);
      setImportResult(result);
      setImportFile(null);
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'Import failed');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async () => {
    if (!updateFile) return;

    setLoading(true);
    setError(null);
    setUpdateResult(null);

    try {
      const result = await bulkService.updateProducts(updateFile);
      setUpdateResult(result);
      setUpdateFile(null);
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'Update failed');
    } finally {
      setLoading(false);
    }
  };

  const renderResults = (result: BulkImportResult, title: string) => (
    <Card className="mt-6 border-2 border-indigo-200 bg-gradient-to-br from-indigo-50 to-white">
      <CardContent className="p-6">
        <div className="flex items-center gap-2 mb-4">
          <CheckCircle className="w-5 h-5 text-indigo-600" />
          <h3 className="text-lg font-bold text-gray-900">{title}</h3>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="bg-white rounded-lg p-4 border-2 border-green-200">
            <div className="flex items-center gap-2 mb-1">
              <CheckCircle className="w-4 h-4 text-green-600" />
              <p className="text-xs font-semibold text-gray-700 uppercase">Success</p>
            </div>
            <p className="text-2xl font-bold text-green-600">{result.success}</p>
          </div>

          <div className="bg-white rounded-lg p-4 border-2 border-red-200">
            <div className="flex items-center gap-2 mb-1">
              <XCircle className="w-4 h-4 text-red-600" />
              <p className="text-xs font-semibold text-gray-700 uppercase">Failed</p>
            </div>
            <p className="text-2xl font-bold text-red-600">{result.failed}</p>
          </div>
        </div>

        {result.errors.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-3">
              <AlertTriangle className="w-4 h-4 text-amber-600" />
              <h4 className="font-semibold text-gray-900">Errors ({result.errors.length})</h4>
            </div>
            <div className="max-h-64 overflow-y-auto border-2 border-gray-200 rounded-lg">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50 sticky top-0">
                  <tr>
                    <th className="px-4 py-2 text-left text-xs font-semibold text-gray-700 uppercase">
                      Row
                    </th>
                    <th className="px-4 py-2 text-left text-xs font-semibold text-gray-700 uppercase">
                      SKU
                    </th>
                    <th className="px-4 py-2 text-left text-xs font-semibold text-gray-700 uppercase">
                      Error
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {result.errors.map((err, idx) => (
                    <tr key={idx} className="hover:bg-gray-50">
                      <td className="px-4 py-2 text-sm font-semibold text-gray-900">{err.row}</td>
                      <td className="px-4 py-2 text-sm">
                        <code className="text-xs font-mono bg-gray-100 px-2 py-1 rounded">
                          {err.sku || '-'}
                        </code>
                      </td>
                      <td className="px-4 py-2 text-sm text-red-600">{err.error}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );

  return (
    <AdminLayout>
      <div className="max-w-6xl mx-auto">
        {/* Page Header */}
        <div className="mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-purple-100 to-pink-100 rounded-lg flex items-center justify-center">
              <Upload className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Bulk Operations</h1>
              <p className="text-sm text-gray-600">Import and update products in bulk using CSV files</p>
            </div>
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <Card className="mb-6 border-2 border-red-200 bg-gradient-to-r from-red-50 to-red-100">
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <XCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
                <p className="text-sm text-red-700 font-medium">{error}</p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Import New Products Section */}
        <Card className="shadow-lg mb-6 border-2 border-green-200">
          <CardContent className="p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-8 h-8 bg-gradient-to-br from-green-100 to-teal-100 rounded-lg flex items-center justify-center">
                <Upload className="w-4 h-4 text-green-600" />
              </div>
              <h2 className="text-xl font-bold text-gray-900">Import New Products</h2>
            </div>

            <p className="text-sm text-gray-600 mb-6">
              Upload a CSV file to bulk create new products. Download the template to see the required format.
            </p>

            <div className="mb-6">
              <Button
                onClick={() => bulkService.downloadProductTemplate()}
                variant="outline"
                className="border-2 border-green-300 hover:bg-green-50"
              >
                <Download className="w-4 h-4 mr-2" />
                Download Import Template
              </Button>
            </div>

            <div className="mb-6">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Select CSV File
              </label>
              <input
                type="file"
                accept=".csv"
                onChange={(e) => setImportFile(e.target.files?.[0] || null)}
                className="block w-full text-sm text-gray-700 border-2 border-gray-300 rounded-lg cursor-pointer focus:outline-none
                  file:mr-4 file:py-2 file:px-4
                  file:rounded-l-lg file:border-0
                  file:text-sm file:font-semibold
                  file:bg-green-50 file:text-green-700
                  hover:file:bg-green-100"
              />
              {importFile && (
                <div className="mt-2 flex items-center gap-2">
                  <FileText className="w-4 h-4 text-green-600" />
                  <span className="text-sm text-gray-700 font-medium">{importFile.name}</span>
                  <Badge variant="success" className="text-xs">Ready</Badge>
                </div>
              )}
            </div>

            <Button
              onClick={handleImport}
              disabled={!importFile || loading}
              className="bg-gradient-to-r from-green-600 to-teal-600 hover:from-green-700 hover:to-teal-700"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                  Importing...
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4 mr-2" />
                  Import Products
                </>
              )}
            </Button>

            {importResult && renderResults(importResult, 'Import Results')}
          </CardContent>
        </Card>

        {/* Update Existing Products Section */}
        <Card className="shadow-lg mb-6 border-2 border-blue-200">
          <CardContent className="p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-lg flex items-center justify-center">
                <RefreshCw className="w-4 h-4 text-blue-600" />
              </div>
              <h2 className="text-xl font-bold text-gray-900">Update Existing Products</h2>
            </div>

            <p className="text-sm text-gray-600 mb-6">
              Upload a CSV file to bulk update existing products. Products are matched by SKU.
            </p>

            <div className="mb-6">
              <Button
                onClick={() => bulkService.downloadUpdateTemplate()}
                variant="outline"
                className="border-2 border-blue-300 hover:bg-blue-50"
              >
                <Download className="w-4 h-4 mr-2" />
                Download Update Template
              </Button>
            </div>

            <div className="mb-6">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Select CSV File
              </label>
              <input
                type="file"
                accept=".csv"
                onChange={(e) => setUpdateFile(e.target.files?.[0] || null)}
                className="block w-full text-sm text-gray-700 border-2 border-gray-300 rounded-lg cursor-pointer focus:outline-none
                  file:mr-4 file:py-2 file:px-4
                  file:rounded-l-lg file:border-0
                  file:text-sm file:font-semibold
                  file:bg-blue-50 file:text-blue-700
                  hover:file:bg-blue-100"
              />
              {updateFile && (
                <div className="mt-2 flex items-center gap-2">
                  <FileText className="w-4 h-4 text-blue-600" />
                  <span className="text-sm text-gray-700 font-medium">{updateFile.name}</span>
                  <Badge variant="default" className="text-xs bg-blue-100 text-blue-700">Ready</Badge>
                </div>
              )}
            </div>

            <Button
              onClick={handleUpdate}
              disabled={!updateFile || loading}
              className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                  Updating...
                </>
              ) : (
                <>
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Update Products
                </>
              )}
            </Button>

            {updateResult && renderResults(updateResult, 'Update Results')}
          </CardContent>
        </Card>

        {/* Instructions */}
        <Card className="shadow-lg border-2 border-indigo-200 bg-gradient-to-br from-indigo-50 to-white">
          <CardContent className="p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-8 h-8 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-lg flex items-center justify-center">
                <Info className="w-4 h-4 text-indigo-600" />
              </div>
              <h2 className="text-xl font-bold text-gray-900">Instructions</h2>
            </div>

            <div className="space-y-4 text-sm text-gray-700">
              <div className="bg-white rounded-lg p-4 border-2 border-green-200">
                <p className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
                  <Upload className="w-4 h-4 text-green-600" />
                  Import New Products
                </p>
                <p className="text-gray-600">
                  Download the template, fill in product details, and upload to create new products in bulk.
                </p>
              </div>

              <div className="bg-white rounded-lg p-4 border-2 border-blue-200">
                <p className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
                  <RefreshCw className="w-4 h-4 text-blue-600" />
                  Update Existing Products
                </p>
                <p className="text-gray-600">
                  Download the update template, specify SKU and fields to update, and upload.
                </p>
              </div>

              <div className="bg-white rounded-lg p-4 border-2 border-amber-200">
                <p className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                  Important Notes
                </p>
                <ul className="list-disc ml-6 space-y-1 text-gray-600">
                  <li>CSV files must have headers matching the template</li>
                  <li>SKU must be unique for imports</li>
                  <li>Updates match products by SKU</li>
                  <li>category_id must reference an existing category</li>
                  <li>Maximum file size: 5MB</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
};
