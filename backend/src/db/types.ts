import type { ColumnType, Generated, Insertable, Selectable, Updateable } from 'kysely';

// Database schema types

export interface Database {
  users: UsersTable;
  customers: CustomersTable;
  addresses: AddressesTable;
  categories: CategoriesTable;
  products: ProductsTable;
  cart_items: CartItemsTable;
  inventory_receipts: InventoryReceiptsTable;
  stock_adjustments: StockAdjustmentsTable;
  quotes: QuotesTable;
  quote_items: QuoteItemsTable;
  orders: OrdersTable;
  order_items: OrderItemsTable;
  invoices: InvoicesTable;
  payments: PaymentsTable;
  favorites: FavoritesTable;
  system_config: SystemConfigTable;
  testimonials: TestimonialsTable;
}

// Users
export interface UsersTable {
  id: Generated<number>;
  customer_id: number | null;
  email: string;
  password_hash: string;
  role: 'customer' | 'admin';
  is_active: ColumnType<boolean, boolean | undefined, boolean>;
  created_at: ColumnType<Date, string | undefined, never>;
  updated_at: ColumnType<Date, string | undefined, string>;
}

export type User = Selectable<UsersTable>;
export type NewUser = Insertable<UsersTable>;
export type UserUpdate = Updateable<UsersTable>;

// Customers
export interface CustomersTable {
  id: Generated<number>;
  organization_name: string;
  contact_person_name: string;
  email: string;
  phone: string;
  gstin: string;
  billing_address: ColumnType<BillingAddress, BillingAddress, BillingAddress>;
  has_credit: ColumnType<boolean, boolean | undefined, boolean>;
  credit_limit: number | null;
  payment_terms: 'net_15' | 'net_30' | 'net_45' | 'net_60' | null;
  created_at: ColumnType<Date, string | undefined, never>;
  updated_at: ColumnType<Date, string | undefined, string>;
}

export interface BillingAddress {
  line1: string;
  line2: string | null;
  city: string;
  state: string;
  pincode: string;
}

export type Customer = Selectable<CustomersTable>;
export type NewCustomer = Insertable<CustomersTable>;
export type CustomerUpdate = Updateable<CustomersTable>;

// Addresses
export interface AddressesTable {
  id: Generated<number>;
  customer_id: number;
  type: 'billing' | 'shipping';
  contact_name: string;
  phone: string;
  address_line_1: string;
  address_line_2: string | null;
  city: string;
  state: string;
  postal_code: string;
  country: string;
  is_default: ColumnType<boolean, boolean | undefined, boolean>;
  created_at: ColumnType<Date, string | undefined, never>;
  updated_at: ColumnType<Date, string | undefined, string>;
}

export type Address = Selectable<AddressesTable>;
export type NewAddress = Insertable<AddressesTable>;
export type AddressUpdate = Updateable<AddressesTable>;

// Categories
export interface CategoriesTable {
  id: Generated<number>;
  name: string;
  slug: string;
  parent_id: number | null;
  display_order: ColumnType<number, number | undefined, number>;
  created_at: ColumnType<Date, string | undefined, never>;
  updated_at: ColumnType<Date, string | undefined, string>;
}

export type Category = Selectable<CategoriesTable>;
export type NewCategory = Insertable<CategoriesTable>;
export type CategoryUpdate = Updateable<CategoriesTable>;

// Products
export interface ProductsTable {
  id: Generated<number>;
  sku: string;
  name: string;
  description: string;
  hsn_code: string;
  manufacturer: string;
  pack_size: string;
  unit_of_measure: string;
  base_price: number;
  gst_rate: number;
  category_id: number;
  image_url: string | null;
  specifications: string | null;
  stock_quantity: ColumnType<number, number | undefined, number>;
  low_stock_threshold: ColumnType<number, number | undefined, number>;
  is_active: ColumnType<boolean, boolean | undefined, boolean>;
  created_at: ColumnType<Date, string | undefined, never>;
  updated_at: ColumnType<Date, string | undefined, string>;
}

export type Product = Selectable<ProductsTable>;
export type NewProduct = Insertable<ProductsTable>;
export type ProductUpdate = Updateable<ProductsTable>;

// Cart Items
export interface CartItemsTable {
  id: Generated<number>;
  user_id: number;
  product_id: number;
  quantity: number;
  created_at: ColumnType<Date, string | undefined, never>;
  updated_at: ColumnType<Date, string | undefined, string>;
}

export type CartItem = Selectable<CartItemsTable>;
export type NewCartItem = Insertable<CartItemsTable>;
export type CartItemUpdate = Updateable<CartItemsTable>;

// Inventory Receipts
export interface InventoryReceiptsTable {
  id: Generated<number>;
  product_id: number;
  batch_number: string;
  expiry_date: string | null;
  supplier_name: string;
  quantity_received: number;
  received_date: string;
  notes: string | null;
  created_by: number;
  created_at: ColumnType<Date, string | undefined, never>;
}

export type InventoryReceipt = Selectable<InventoryReceiptsTable>;
export type NewInventoryReceipt = Insertable<InventoryReceiptsTable>;

// Stock Adjustments
export interface StockAdjustmentsTable {
  id: Generated<number>;
  product_id: number;
  quantity_change: number;
  reason: string;
  notes: string | null;
  created_by: number;
  created_at: ColumnType<Date, string | undefined, never>;
}

export type StockAdjustment = Selectable<StockAdjustmentsTable>;
export type NewStockAdjustment = Insertable<StockAdjustmentsTable>;

// Quotes
export interface QuotesTable {
  id: Generated<number>;
  quote_number: string;
  customer_id: number;
  subtotal: number;
  gst_amount: number;
  total: number;
  validity_days: ColumnType<number, number | undefined, number>;
  issued_date: string;
  expires_at: string;
  status: 'pending' | 'accepted' | 'expired' | 'cancelled';
  accepted_at: Date | null;
  notes: string | null;
  created_by: number;
  created_at: ColumnType<Date, string | undefined, never>;
  updated_at: ColumnType<Date, string | undefined, string>;
}

export type Quote = Selectable<QuotesTable>;
export type NewQuote = Insertable<QuotesTable>;
export type QuoteUpdate = Updateable<QuotesTable>;

// Quote Items
export interface QuoteItemsTable {
  id: Generated<number>;
  quote_id: number;
  product_id: number;
  product_name: string;
  hsn_code: string;
  pack_size: string;
  quantity: number;
  unit_price: number;
  gst_rate: number;
  line_total: number;
  created_at: ColumnType<Date, string | undefined, never>;
}

export type QuoteItem = Selectable<QuoteItemsTable>;
export type NewQuoteItem = Insertable<QuoteItemsTable>;

// Orders
export interface OrdersTable {
  id: Generated<number>;
  order_number: string;
  customer_id: number;
  user_id: number;
  quote_id: number | null;
  shipping_address: ColumnType<ShippingAddress, ShippingAddress, ShippingAddress>;
  payment_type: 'credit' | 'razorpay' | 'bank_transfer';
  payment_status: 'pending' | 'paid' | 'failed';
  razorpay_order_id: string | null;
  razorpay_payment_id: string | null;
  bank_transfer_proof_url: string | null;
  subtotal: number;
  gst_amount: number;
  shipping_charge: number;
  total: number;
  status: 'pending' | 'pending_credit_review' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  tracking_number: string | null;
  shipped_at: Date | null;
  delivered_at: Date | null;
  cancelled_at: Date | null;
  cancellation_reason: string | null;
  created_at: ColumnType<Date, string | undefined, never>;
  updated_at: ColumnType<Date, string | undefined, string>;
}

export interface ShippingAddress {
  contact_name: string;
  phone: string;
  address_line_1: string;
  address_line_2?: string;
  city: string;
  state: string;
  postal_code: string;
  country: string;
}

export type Order = Selectable<OrdersTable>;
export type NewOrder = Insertable<OrdersTable>;
export type OrderUpdate = Updateable<OrdersTable>;

// Order Items
export interface OrderItemsTable {
  id: Generated<number>;
  order_id: number;
  product_id: number;
  product_name: string;
  sku: string;
  hsn_code: string;
  pack_size: string;
  quantity: number;
  unit_price: number;
  gst_rate: number;
  line_total: number;
  created_at: ColumnType<Date, string | undefined, never>;
}

export type OrderItem = Selectable<OrderItemsTable>;
export type NewOrderItem = Insertable<OrderItemsTable>;

// Invoices
export interface InvoicesTable {
  id: Generated<number>;
  invoice_number: string;
  order_id: number;
  customer_id: number;
  invoice_date: string;
  due_date: string;
  subtotal: number;
  cgst_amount: number | null;
  sgst_amount: number | null;
  igst_amount: number | null;
  total: number;
  payment_status: 'unpaid' | 'paid';
  paid_at: Date | null;
  pdf_url: string | null;
  created_at: ColumnType<Date, string | undefined, never>;
  updated_at: ColumnType<Date, string | undefined, string>;
}

export type Invoice = Selectable<InvoicesTable>;
export type NewInvoice = Insertable<InvoicesTable>;
export type InvoiceUpdate = Updateable<InvoicesTable>;

// Payments
export interface PaymentsTable {
  id: Generated<number>;
  invoice_id: number;
  amount: number;
  payment_date: string;
  payment_method: 'razorpay' | 'bank_transfer' | 'other';
  reference_number: string | null;
  notes: string | null;
  recorded_by: number;
  created_at: ColumnType<Date, string | undefined, never>;
}

export type Payment = Selectable<PaymentsTable>;
export type NewPayment = Insertable<PaymentsTable>;

// Favorites
export interface FavoritesTable {
  id: Generated<number>;
  customer_id: number;
  product_id: number;
  created_at: ColumnType<Date, string | undefined, never>;
}

export type Favorite = Selectable<FavoritesTable>;
export type NewFavorite = Insertable<FavoritesTable>;

// System Config
export interface SystemConfigTable {
  id: Generated<number>;
  key: string;
  value: ColumnType<Record<string, unknown>, Record<string, unknown>, Record<string, unknown>>;
  updated_by: number | null;
  updated_at: ColumnType<Date, string | undefined, string>;
}

export type SystemConfig = Selectable<SystemConfigTable>;
export type NewSystemConfig = Insertable<SystemConfigTable>;
export type SystemConfigUpdate = Updateable<SystemConfigTable>;

// Testimonials
export interface TestimonialsTable {
  id: Generated<number>;
  customer_name: string;
  company_name: string;
  role: string | null;
  testimonial_text: string;
  rating: ColumnType<number, number | undefined, number>;
  photo_url: string | null;
  is_featured: ColumnType<boolean, boolean | undefined, boolean>;
  is_active: ColumnType<boolean, boolean | undefined, boolean>;
  display_order: ColumnType<number, number | undefined, number>;
  created_at: ColumnType<Date, string | undefined, never>;
  updated_at: ColumnType<Date, string | undefined, string>;
}

export type Testimonial = Selectable<TestimonialsTable>;
export type NewTestimonial = Insertable<TestimonialsTable>;
export type TestimonialUpdate = Updateable<TestimonialsTable>;
