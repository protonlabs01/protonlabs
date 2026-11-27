import api from './auth.service';

export interface Product {
  id: number;
  sku: string;
  name: string;
  description: string;
  hsn_code: string;
  manufacturer: string;
  pack_size: string;
  unit_of_measure: string;
  base_price: number;
  gst_rate: number;
  price_with_gst: number;
  category_id: number;
  category_name: string;
  stock_quantity: number;
  low_stock_threshold: number;
  is_active: boolean;
  in_stock: boolean;
  low_stock: boolean;
  image_url?: string;
  specifications?: string;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  parent_id: number | null;
  display_order?: number;
  subcategories?: Category[];
}

export interface ProductListResponse {
  products: Product[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

export interface SearchSuggestion {
  id: number;
  name: string;
  sku: string;
  manufacturer: string;
  price: number;
  price_with_gst: number;
  image_url?: string;
  in_stock: boolean;
}

export interface SearchFilters {
  search?: string;
  category_id?: number;
  manufacturer?: string;
  in_stock?: boolean;
  sort?: 'relevance' | 'price_asc' | 'price_desc' | 'name_asc';
}

export const productService = {
  async listProducts(
    page = 1,
    limit = 20,
    filters?: SearchFilters
  ): Promise<ProductListResponse> {
    const params = new URLSearchParams({ page: String(page), limit: String(limit) });

    if (filters?.search) {
      params.append('search', filters.search);
    }
    if (filters?.category_id) {
      params.append('categoryId', String(filters.category_id));
    }
    if (filters?.manufacturer) {
      params.append('manufacturer', filters.manufacturer);
    }
    if (filters?.in_stock !== undefined) {
      params.append('in_stock', String(filters.in_stock));
    }
    if (filters?.sort) {
      params.append('sort', filters.sort);
    }

    const response = await api.get(`/products?${params}`);
    return response.data;
  },

  async searchAutocomplete(query: string): Promise<{ suggestions: SearchSuggestion[] }> {
    const response = await api.get(`/products/autocomplete?q=${encodeURIComponent(query)}`);
    return response.data;
  },

  async getProduct(id: number): Promise<Product> {
    const response = await api.get(`/products/${id}`);
    return response.data;
  },

  async listCategories(): Promise<{ categories: Category[]; total: number }> {
    const response = await api.get('/categories');
    return response.data;
  },

  async getCategory(id: number): Promise<Category> {
    const response = await api.get(`/categories/${id}`);
    return response.data;
  },
};
