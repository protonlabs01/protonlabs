import { useState, useEffect } from 'react';
import { toast } from '../../lib/toast';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Package,
  Hash,
  FileText,
  Tag,
  Building2,
  Box,
  Ruler,
  DollarSign,
  Percent,
  FolderTree,
  TrendingUp,
  AlertTriangle,
  Save,
  X,
  Edit,
  Plus,
} from 'lucide-react';
import { productService, Category } from '../../services/product.service';
import { adminService, CreateProductData } from '../../services/admin.service';
import { AdminLayout } from '../../components/AdminLayout';
import { Card, CardContent } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Select } from '../../components/ui/select';

export function ProductFormPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEdit = !!id;

  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>('');
  const [uploadingImage, setUploadingImage] = useState(false);

  const [formData, setFormData] = useState<CreateProductData>({
    sku: '',
    name: '',
    description: '',
    hsn_code: '',
    manufacturer: '',
    pack_size: '',
    unit_of_measure: '',
    base_price: 0,
    gst_rate: 0,
    category_id: 0,
    stock_quantity: 0,
    low_stock_threshold: 10,
    is_active: true,
    image_url: '',
  });

  useEffect(() => {
    loadCategories();
    if (isEdit) {
      loadProduct();
    }
  }, [id]);

  const loadCategories = async () => {
    try {
      const response = await productService.listCategories();
      setCategories(response.categories);
    } catch (error) {
      console.error('Failed to load categories:', error);
    }
  };

  const loadProduct = async () => {
    if (!id) return;
    setLoading(true);
    try {
      const product = await productService.getProduct(parseInt(id));
      setFormData({
        sku: product.sku,
        name: product.name,
        description: product.description,
        hsn_code: product.hsn_code,
        manufacturer: product.manufacturer,
        pack_size: product.pack_size,
        unit_of_measure: product.unit_of_measure,
        base_price: Number(product.base_price),
        gst_rate: Number(product.gst_rate),
        category_id: product.category_id,
        stock_quantity: product.stock_quantity,
        low_stock_threshold: product.low_stock_threshold,
        is_active: product.is_active,
        image_url: product.image_url || '',
      });

      // Set image preview if product has an image
      if (product.image_url) {
        setImagePreview(product.image_url);
      }
    } catch (error) {
      setError('Failed to load product');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      // Upload image if one is selected
      if (imageFile) {
        const imageUrl = await uploadImage();
        if (imageUrl) {
          formData.image_url = imageUrl;
        }
      }

      if (isEdit) {
        await adminService.updateProduct(parseInt(id!), formData);
      } else {
        await adminService.createProduct(formData);
      }
      navigate('/admin/products');
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'Failed to save product');
    } finally {
      setSubmitting(false);
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;
    setFormData({
      ...formData,
      [name]:
        type === 'number'
          ? parseFloat(value) || 0
          : type === 'checkbox'
          ? (e.target as HTMLInputElement).checked
          : value,
    });
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.match(/image\/(jpeg|jpg|png|webp)/)) {
      setError('Please select a valid image file (JPG, PNG, or WebP)');
      return;
    }

    // Validate file size (max 2MB)
    if (file.size > 2 * 1024 * 1024) {
      setError('Image size must be less than 2MB');
      return;
    }

    setImageFile(file);

    // Create preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const removeImage = () => {
    setImageFile(null);
    setImagePreview('');
    setFormData({ ...formData, image_url: '' });
  };

  const uploadImage = async (): Promise<string | null> => {
    if (!imageFile) return null;

    setUploadingImage(true);
    try {
      // Convert file to base64
      const base64 = await fileToBase64(imageFile);

      // Upload to backend
      const response = await fetch('http://localhost:3000/api/upload/product-image', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          file: base64,
          filename: imageFile.name,
          mimeType: imageFile.type,
        }),
      });

      if (!response.ok) {
        throw new Error('Upload failed');
      }

      const data = await response.json();
      return `http://localhost:3000${data.url}`;
    } catch (error) {
      console.error('Image upload error:', error);
      throw new Error('Failed to upload image');
    } finally {
      setUploadingImage(false);
    }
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
            <p className="text-gray-600 font-medium">Loading product...</p>
          </div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="max-w-5xl mx-auto">
        {/* Page Header */}
        <div className="mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-teal-100 to-indigo-100 rounded-lg flex items-center justify-center">
              {isEdit ? <Edit className="w-6 h-6 text-teal-600" /> : <Plus className="w-6 h-6 text-teal-600" />}
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
                {isEdit ? 'Edit Product' : 'Add New Product'}
              </h1>
              <p className="text-sm text-gray-600">
                {isEdit ? 'Update product information' : 'Create a new product in the catalog'}
              </p>
            </div>
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <Card className="mb-6 border-2 border-red-200 bg-gradient-to-r from-red-50 to-red-100">
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0" />
                <p className="text-sm text-red-700 font-medium">{error}</p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Form Card */}
        <Card className="shadow-lg border-2 border-teal-200">
          <CardContent className="p-6">
            <form onSubmit={handleSubmit} className="space-y-8">
              {/* Basic Information */}
              <div>
                <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <Package className="w-5 h-5 text-teal-600" />
                  Basic Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      <div className="flex items-center gap-2">
                        <Hash className="w-4 h-4 text-gray-500" />
                        SKU <span className="text-red-500">*</span>
                      </div>
                    </label>
                    <Input
                      type="text"
                      name="sku"
                      value={formData.sku}
                      onChange={handleChange}
                      required
                      placeholder="e.g., SD035"
                      className="border-2 focus:border-teal-500 font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      <div className="flex items-center gap-2">
                        <Package className="w-4 h-4 text-gray-500" />
                        Product Name <span className="text-red-500">*</span>
                      </div>
                    </label>
                    <Input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      required
                      placeholder="e.g., Amikacin Disc"
                      className="border-2 focus:border-teal-500"
                    />
                  </div>
                </div>

                <div className="mt-6">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-gray-500" />
                      Description <span className="text-red-500">*</span>
                    </div>
                  </label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    required
                    rows={3}
                    placeholder="Product description..."
                    className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-teal-500 focus:ring-teal-500"
                  />
                </div>

                <div className="mt-6">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    <div className="flex items-center gap-2">
                      <svg className="w-4 h-4 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      Product Image (Optional)
                    </div>
                  </label>

                  {/* Image Preview */}
                  {(imagePreview || formData.image_url) && (
                    <div className="mb-4 relative inline-block">
                      <img
                        src={imagePreview || formData.image_url}
                        alt="Product preview"
                        className="w-32 h-32 object-cover rounded-lg border-2 border-gray-300"
                      />
                      <button
                        type="button"
                        onClick={removeImage}
                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  )}

                  {/* File Input */}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/jpg,image/webp"
                    onChange={handleImageChange}
                    className="block w-full text-sm text-gray-600 cursor-pointer
                      file:mr-4 file:py-2 file:px-4
                      file:rounded-lg file:border-0
                      file:text-sm file:font-semibold
                      file:bg-teal-600 file:text-white
                      file:cursor-pointer
                      hover:file:bg-teal-700
                      file:transition-colors"
                  />
                  <p className="mt-1 text-xs text-gray-500">
                    JPG, PNG, or WebP • Max 2MB
                  </p>
                </div>
              </div>

              {/* Product Details */}
              <div>
                <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <Tag className="w-5 h-5 text-indigo-600" />
                  Product Details
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      <div className="flex items-center gap-2">
                        <Hash className="w-4 h-4 text-gray-500" />
                        HSN Code <span className="text-red-500">*</span>
                      </div>
                    </label>
                    <Input
                      type="text"
                      name="hsn_code"
                      value={formData.hsn_code}
                      onChange={handleChange}
                      required
                      placeholder="e.g., 38221990"
                      className="border-2 focus:border-teal-500 font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      <div className="flex items-center gap-2">
                        <Building2 className="w-4 h-4 text-gray-500" />
                        Manufacturer <span className="text-red-500">*</span>
                      </div>
                    </label>
                    <Input
                      type="text"
                      name="manufacturer"
                      value={formData.manufacturer}
                      onChange={handleChange}
                      required
                      placeholder="e.g., Himedia"
                      className="border-2 focus:border-teal-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      <div className="flex items-center gap-2">
                        <Box className="w-4 h-4 text-gray-500" />
                        Pack Size <span className="text-red-500">*</span>
                      </div>
                    </label>
                    <Input
                      type="text"
                      name="pack_size"
                      value={formData.pack_size}
                      onChange={handleChange}
                      required
                      placeholder="e.g., 1000 Disc"
                      className="border-2 focus:border-teal-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      <div className="flex items-center gap-2">
                        <Ruler className="w-4 h-4 text-gray-500" />
                        Unit of Measure <span className="text-red-500">*</span>
                      </div>
                    </label>
                    <Input
                      type="text"
                      name="unit_of_measure"
                      value={formData.unit_of_measure}
                      onChange={handleChange}
                      required
                      placeholder="e.g., pieces, grams, ml"
                      className="border-2 focus:border-teal-500"
                    />
                  </div>
                </div>
              </div>

              {/* Pricing */}
              <div>
                <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <DollarSign className="w-5 h-5 text-green-600" />
                  Pricing & Tax
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      <div className="flex items-center gap-2">
                        <DollarSign className="w-4 h-4 text-gray-500" />
                        Base Price (₹) <span className="text-red-500">*</span>
                      </div>
                    </label>
                    <Input
                      type="number"
                      name="base_price"
                      value={formData.base_price}
                      onChange={handleChange}
                      required
                      step="0.01"
                      min="0"
                      placeholder="0.00"
                      className="border-2 focus:border-teal-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      <div className="flex items-center gap-2">
                        <Percent className="w-4 h-4 text-gray-500" />
                        GST Rate (%) <span className="text-red-500">*</span>
                      </div>
                    </label>
                    <Input
                      type="number"
                      name="gst_rate"
                      value={formData.gst_rate}
                      onChange={handleChange}
                      required
                      step="0.01"
                      min="0"
                      max="100"
                      placeholder="0.00"
                      className="border-2 focus:border-teal-500"
                    />
                  </div>
                </div>
              </div>

              {/* Category & Inventory */}
              <div>
                <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <FolderTree className="w-5 h-5 text-purple-600" />
                  Category & Inventory
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="md:col-span-3">
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      <div className="flex items-center gap-2">
                        <FolderTree className="w-4 h-4 text-gray-500" />
                        Category <span className="text-red-500">*</span>
                      </div>
                    </label>
                    <Select
                      name="category_id"
                      value={formData.category_id}
                      onChange={handleChange}
                      required
                      icon={<FolderTree className="w-4 h-4" />}
                    >
                      <option value="">Select a category</option>
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name}
                        </option>
                      ))}
                    </Select>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      <div className="flex items-center gap-2">
                        <TrendingUp className="w-4 h-4 text-gray-500" />
                        Stock Quantity <span className="text-red-500">*</span>
                      </div>
                    </label>
                    <Input
                      type="number"
                      name="stock_quantity"
                      value={formData.stock_quantity}
                      onChange={handleChange}
                      required
                      min="0"
                      placeholder="0"
                      className="border-2 focus:border-teal-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      <div className="flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4 text-gray-500" />
                        Low Stock Threshold <span className="text-red-500">*</span>
                      </div>
                    </label>
                    <Input
                      type="number"
                      name="low_stock_threshold"
                      value={formData.low_stock_threshold}
                      onChange={handleChange}
                      required
                      min="0"
                      placeholder="10"
                      className="border-2 focus:border-teal-500"
                    />
                  </div>

                  <div className="flex items-center pt-8">
                    <input
                      type="checkbox"
                      name="is_active"
                      checked={formData.is_active}
                      onChange={handleChange}
                      className="h-5 w-5 text-teal-600 focus:ring-teal-500 border-2 border-gray-300 rounded"
                    />
                    <label className="ml-3 block text-sm font-semibold text-gray-900">
                      Product is Active
                    </label>
                  </div>
                </div>
              </div>

              {/* Submit Buttons */}
              <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t-2 border-gray-200">
                <Button
                  type="submit"
                  disabled={submitting || uploadingImage}
                  className="flex-1 bg-gradient-to-r from-teal-600 to-indigo-600 hover:from-teal-700 hover:to-indigo-700 h-12"
                >
                  {uploadingImage ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                      Uploading Image...
                    </>
                  ) : submitting ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="w-5 h-5 mr-2" />
                      {isEdit ? 'Update Product' : 'Create Product'}
                    </>
                  )}
                </Button>
                <Button
                  type="button"
                  onClick={() => navigate('/admin/products')}
                  variant="outline"
                  className="sm:w-auto border-2 h-12"
                >
                  <X className="w-5 h-5 mr-2" />
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}

// Helper function to convert file to base64
function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = reader.result as string;
      // Remove data URL prefix (e.g., "data:image/jpeg;base64,")
      const base64 = result.split(',')[1];
      resolve(base64);
    };
    reader.onerror = error => reject(error);
  });
}
