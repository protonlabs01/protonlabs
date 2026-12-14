import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import session from 'express-session';
import { checkDatabaseConnection } from './db/connection.js';
import authRoutes from './routes/auth.routes.js';
import productRoutes from './routes/product.routes.js';
import categoryRoutes from './routes/category.routes.js';
import cartRoutes from './routes/cart.routes.js';
import orderRoutes from './routes/order.routes.js';
import accountRoutes from './routes/account.routes.js';
import favoriteRoutes from './routes/favorite.routes.js';
import uploadRoutes from './routes/upload.routes.js';
import invoiceRoutes from './routes/invoice.routes.js';
import adminProductRoutes from './routes/admin/product.routes.js';
import adminOrderRoutes from './routes/admin/order.routes.js';
import adminCustomerRoutes from './routes/admin/customer.routes.js';
import adminInventoryRoutes from './routes/admin/inventory.routes.js';
import adminBulkRoutes from './routes/admin/bulk.routes.js';
import adminInvoiceRoutes from './routes/admin/invoice.routes.js';
import adminPaymentRoutes from './routes/admin/payment.routes.js';
import adminQuoteRoutes from './routes/admin/quote.routes.js';
import adminAnalyticsRoutes from './routes/admin/analytics.routes.js';
import quoteRoutes from './routes/quote.routes.js';
import contactRoutes from './routes/contact.routes.js';
import configRoutes from './routes/config.routes.js';
import testimonialRoutes from './routes/testimonial.routes.js';
import adminTestimonialRoutes from './routes/admin/testimonial.routes.js';
import paymentRoutes from './routes/payment.routes.js';

export const app = express();

declare module 'express-session' {
  interface SessionData {
    userId: number;
    email: string;
    role: string;
  }
}

// Middleware
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(
  session({
    secret: process.env.SESSION_SECRET || 'dev-session-secret-change-in-production',
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: process.env.NODE_ENV === 'production',
      httpOnly: true,
      sameSite: 'lax',
      maxAge: 24 * 60 * 60 * 1000, // 24 hours
    },
  })
);

// Health check endpoint
app.get('/health', async (_req, res) => {
  const dbConnected = await checkDatabaseConnection();

  if (dbConnected) {
    res.json({
      status: 'healthy',
      database: 'connected',
      timestamp: new Date().toISOString(),
    });
  } else {
    res.status(503).json({
      status: 'unhealthy',
      database: 'disconnected',
      timestamp: new Date().toISOString(),
    });
  }
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/account', accountRoutes);
app.use('/api/favorites', favoriteRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/invoices', invoiceRoutes);
app.use('/api/quotes', quoteRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/config', configRoutes);
app.use('/api/testimonials', testimonialRoutes);
app.use('/api/payment', paymentRoutes);

// Serve uploaded files
app.use('/uploads', express.static('uploads'));
app.use('/api/admin/products', adminProductRoutes);
app.use('/api/admin/orders', adminOrderRoutes);
app.use('/api/admin/customers', adminCustomerRoutes);
app.use('/api/admin/inventory', adminInventoryRoutes);
app.use('/api/admin/bulk', adminBulkRoutes);
app.use('/api/admin/invoices', adminInvoiceRoutes);
app.use('/api/admin/payments', adminPaymentRoutes);
app.use('/api/admin/quotes', adminQuoteRoutes);
app.use('/api/admin/analytics', adminAnalyticsRoutes);
app.use('/api/admin/testimonials', adminTestimonialRoutes);

// 404 handler
app.use((_req, res) => {
  res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Route not found' } });
});

// Error handler
app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('Error:', err);
  res.status(500).json({
    error: {
      code: 'INTERNAL_SERVER_ERROR',
      message: process.env.NODE_ENV === 'production' ? 'An error occurred' : err.message,
    },
  });
});

export default app;
