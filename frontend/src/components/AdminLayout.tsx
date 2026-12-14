import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  ShoppingCart,
  Users,
  CreditCard,
  Package,
  FolderTree,
  Warehouse,
  ClipboardList,
  FileSpreadsheet,
  LogOut,
  Menu,
  X,
  ChevronRight,
  TrendingUp,
  FileText,
  DollarSign,
  MessageSquareQuote,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { Button } from './ui/button';

interface AdminLayoutProps {
  children: React.ReactNode;
}

interface NavItem {
  name: string;
  path: string;
  icon: React.ElementType;
  badge?: number;
}

interface NavSection {
  title: string;
  items: NavItem[];
}

export function AdminLayout({ children }: AdminLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  const navSections: NavSection[] = [
    {
      title: 'Main',
      items: [
        { name: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
        { name: 'Orders', path: '/admin/orders', icon: ShoppingCart },
        { name: 'Quotations', path: '/admin/quotations', icon: FileText },
        { name: 'Payments', path: '/admin/payments', icon: DollarSign },
        { name: 'Credit Review', path: '/admin/credit-review', icon: CreditCard },
      ],
    },
    {
      title: 'Catalog',
      items: [
        { name: 'Products', path: '/admin/products', icon: Package },
        { name: 'Categories', path: '/admin/categories', icon: FolderTree },
        { name: 'Bulk Operations', path: '/admin/bulk-operations', icon: FileSpreadsheet },
      ],
    },
    {
      title: 'Inventory',
      items: [
        { name: 'Receipts', path: '/admin/inventory/receipts', icon: ClipboardList },
        { name: 'Receive Stock', path: '/admin/inventory/receive', icon: TrendingUp },
        { name: 'Adjustments', path: '/admin/inventory/adjustments', icon: Warehouse },
      ],
    },
    {
      title: 'Users',
      items: [
        { name: 'Customers', path: '/admin/customers', icon: Users },
      ],
    },
    {
      title: 'Content',
      items: [
        { name: 'Testimonials', path: '/admin/testimonials', icon: MessageSquareQuote },
      ],
    },
  ];

  const isActiveLink = (path: string) => {
    return location.pathname === path;
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="flex items-center justify-between p-6 border-b border-gray-700">
        <Link
          to="/admin/dashboard"
          className="flex items-center gap-3 group"
        >
          <div className="relative">
            <img
              src="/protonlabs-logo.jpg"
              alt="ProtonLabs"
              className="h-12 w-12 rounded-xl object-cover shadow-lg group-hover:shadow-teal-500/50 transition-all"
            />
            <div className="absolute inset-0 rounded-xl ring-2 ring-teal-500/30 group-hover:ring-teal-400/60 transition-all"></div>
          </div>
          <div>
            <div className="text-lg font-bold text-white">
              ProtonLabs
            </div>
            <div className="text-xs text-teal-400">Admin Panel</div>
          </div>
        </Link>
        <button
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden text-gray-400 hover:text-white"
        >
          <X className="w-6 h-6" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto p-4 space-y-6">
        {navSections.map((section) => (
          <div key={section.title}>
            <h3 className="px-3 mb-2 text-xs font-semibold text-gray-400 uppercase tracking-wider">
              {section.title}
            </h3>
            <div className="space-y-1">
              {section.items.map((item) => {
                const Icon = item.icon;
                const isActive = isActiveLink(item.path);
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setSidebarOpen(false)}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all group ${
                      isActive
                        ? 'bg-gradient-to-r from-teal-600 to-indigo-600 text-white shadow-lg'
                        : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                    }`}
                  >
                    <Icon className={`w-5 h-5 ${isActive ? 'text-white' : 'text-gray-400 group-hover:text-white'}`} />
                    <span className="flex-1 font-medium">{item.name}</span>
                    {item.badge && (
                      <span className="px-2 py-0.5 text-xs font-bold bg-red-500 text-white rounded-full">
                        {item.badge}
                      </span>
                    )}
                    {isActive && <ChevronRight className="w-4 h-4" />}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* User Info & Logout */}
      <div className="p-4 border-t border-gray-700">
        <div className="flex items-center gap-3 px-3 py-2 mb-2 rounded-lg bg-gray-700/50">
          <div className="w-9 h-9 bg-gradient-to-br from-teal-500 to-indigo-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
            {user?.email?.charAt(0).toUpperCase() || 'A'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white truncate">{user?.email}</p>
            <p className="text-xs text-gray-400">Administrator</p>
          </div>
        </div>
        <Button
          onClick={handleLogout}
          variant="ghost"
          className="w-full justify-start text-gray-300 hover:text-white hover:bg-red-600/20"
        >
          <LogOut className="w-4 h-4 mr-2" />
          Logout
        </Button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 z-50 h-full w-64 bg-gray-800 transform transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <SidebarContent />
      </aside>

      {/* Main Content */}
      <div className="lg:pl-64">
        {/* Top Bar */}
        <header className="bg-white shadow-sm sticky top-0 z-30">
          <div className="px-4 py-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between">
              {/* Mobile Menu Button */}
              <button
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden text-gray-600 hover:text-gray-900"
              >
                <Menu className="w-6 h-6" />
              </button>

              {/* Page Title - Hidden on mobile, can be customized per page */}
              <div className="flex-1 lg:pl-0 pl-4">
                <h1 className="text-xl md:text-2xl font-bold text-gray-900">
                  Admin Panel
                </h1>
              </div>

              {/* Quick Actions - Desktop Only */}
              <div className="hidden lg:flex items-center gap-2">
                <div className="text-sm text-gray-600">
                  Welcome, <span className="font-semibold text-gray-900">{user?.email?.split('@')[0]}</span>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="p-4 sm:p-6 lg:p-8">
          {children}
        </main>

        {/* Footer */}
        <footer className="bg-white border-t border-gray-200 py-4">
          <div className="px-4 sm:px-6 lg:px-8">
            <p className="text-center text-sm text-gray-600">
              © {new Date().getFullYear()} ProtonLabs. Admin Dashboard.
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
}
