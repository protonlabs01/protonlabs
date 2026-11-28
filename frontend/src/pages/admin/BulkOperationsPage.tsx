import React, { useState } from 'react';
import { bulkService, BulkImportResult } from '../../services/bulk.service';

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

  return (
    <div className="max-w-6xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">Bulk Operations</h1>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      {/* Product Import Section */}
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <h2 className="text-xl font-semibold mb-4">Import New Products</h2>
        <p className="text-gray-600 mb-4">
          Upload a CSV file to bulk create new products. Download the template to see the required format.
        </p>

        <div className="flex gap-4 mb-4">
          <button
            onClick={() => bulkService.downloadProductTemplate()}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Download Template
          </button>
        </div>

        <div className="mb-4">
          <input
            type="file"
            accept=".csv"
            onChange={(e) => setImportFile(e.target.files?.[0] || null)}
            className="block w-full text-sm text-gray-500
              file:mr-4 file:py-2 file:px-4
              file:rounded file:border-0
              file:text-sm file:font-semibold
              file:bg-blue-50 file:text-blue-700
              hover:file:bg-blue-100"
          />
        </div>

        <button
          onClick={handleImport}
          disabled={!importFile || loading}
          className="px-6 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          {loading ? 'Importing...' : 'Import Products'}
        </button>

        {importResult && (
          <div className="mt-4 p-4 bg-gray-50 rounded">
            <h3 className="font-semibold mb-2">Import Results</h3>
            <p className="text-green-600">Successfully imported: {importResult.success}</p>
            <p className="text-red-600">Failed: {importResult.failed}</p>

            {importResult.errors.length > 0 && (
              <div className="mt-4">
                <h4 className="font-semibold mb-2">Errors:</h4>
                <div className="max-h-64 overflow-y-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-100">
                      <tr>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Row</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">SKU</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Error</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {importResult.errors.map((err, idx) => (
                        <tr key={idx}>
                          <td className="px-4 py-2 text-sm">{err.row}</td>
                          <td className="px-4 py-2 text-sm">{err.sku || '-'}</td>
                          <td className="px-4 py-2 text-sm text-red-600">{err.error}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Product Update Section */}
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <h2 className="text-xl font-semibold mb-4">Update Existing Products</h2>
        <p className="text-gray-600 mb-4">
          Upload a CSV file to bulk update existing products. Products are matched by SKU.
        </p>

        <div className="flex gap-4 mb-4">
          <button
            onClick={() => bulkService.downloadUpdateTemplate()}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Download Template
          </button>
        </div>

        <div className="mb-4">
          <input
            type="file"
            accept=".csv"
            onChange={(e) => setUpdateFile(e.target.files?.[0] || null)}
            className="block w-full text-sm text-gray-500
              file:mr-4 file:py-2 file:px-4
              file:rounded file:border-0
              file:text-sm file:font-semibold
              file:bg-blue-50 file:text-blue-700
              hover:file:bg-blue-100"
          />
        </div>

        <button
          onClick={handleUpdate}
          disabled={!updateFile || loading}
          className="px-6 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          {loading ? 'Updating...' : 'Update Products'}
        </button>

        {updateResult && (
          <div className="mt-4 p-4 bg-gray-50 rounded">
            <h3 className="font-semibold mb-2">Update Results</h3>
            <p className="text-green-600">Successfully updated: {updateResult.success}</p>
            <p className="text-red-600">Failed: {updateResult.failed}</p>

            {updateResult.errors.length > 0 && (
              <div className="mt-4">
                <h4 className="font-semibold mb-2">Errors:</h4>
                <div className="max-h-64 overflow-y-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-100">
                      <tr>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Row</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">SKU</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Error</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {updateResult.errors.map((err, idx) => (
                        <tr key={idx}>
                          <td className="px-4 py-2 text-sm">{err.row}</td>
                          <td className="px-4 py-2 text-sm">{err.sku || '-'}</td>
                          <td className="px-4 py-2 text-sm text-red-600">{err.error}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Instructions */}
      <div className="bg-blue-50 rounded-lg p-6">
        <h2 className="text-xl font-semibold mb-4">Instructions</h2>
        <div className="space-y-2 text-sm text-gray-700">
          <p><strong>Import:</strong> Download the template, fill in product details, and upload to create new products.</p>
          <p><strong>Update:</strong> Download the update template, specify SKU and fields to update, and upload.</p>
          <p><strong>Notes:</strong></p>
          <ul className="list-disc ml-6 space-y-1">
            <li>CSV files must have headers matching the template</li>
            <li>SKU must be unique for imports</li>
            <li>Updates match products by SKU</li>
            <li>category_id must reference an existing category</li>
            <li>Maximum file size: 5MB</li>
          </ul>
        </div>
      </div>
    </div>
  );
};
