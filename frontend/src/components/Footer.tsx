import { Link } from 'react-router-dom';
import { MessageCircle } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-300 py-12 md:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 md:gap-12 mb-8 md:mb-12">
          {/* Brand Section */}
          <div className="sm:col-span-2 md:col-span-1">
            <h3 className="text-white text-xl md:text-2xl font-bold mb-3 md:mb-4 bg-gradient-to-r from-teal-400 to-indigo-400 bg-clip-text text-transparent">
              ProtonLabs
            </h3>
            <p className="text-gray-400 mb-4 text-sm md:text-base">
              Your trusted partner for laboratory supplies and chemicals across India.
            </p>
            <div className="flex gap-3">
              <div className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center hover:bg-teal-600 transition cursor-pointer">
                <span className="text-sm">Li</span>
              </div>
              <div className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center hover:bg-teal-600 transition cursor-pointer">
                <span className="text-sm">Tw</span>
              </div>
              <div className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center hover:bg-teal-600 transition cursor-pointer">
                <span className="text-sm">Fb</span>
              </div>
            </div>
          </div>

          {/* Products Links */}
          <div>
            <h4 className="text-white font-semibold mb-3 md:mb-4 text-base md:text-lg">Products</h4>
            <ul className="space-y-2 md:space-y-3 text-sm">
              <li>
                <Link to="/products" className="hover:text-teal-400 transition cursor-pointer">
                  Browse All
                </Link>
              </li>
              <li>
                <Link to="/products?category=1" className="hover:text-teal-400 transition cursor-pointer">
                  Chemicals
                </Link>
              </li>
              <li>
                <Link to="/products?category=2" className="hover:text-teal-400 transition cursor-pointer">
                  Laboratory Equipment
                </Link>
              </li>
              <li>
                <Link to="/products?category=3" className="hover:text-teal-400 transition cursor-pointer">
                  Safety Supplies
                </Link>
              </li>
            </ul>
          </div>

          {/* Company Links */}
          <div>
            <h4 className="text-white font-semibold mb-3 md:mb-4 text-base md:text-lg">Company</h4>
            <ul className="space-y-2 md:space-y-3 text-sm">
              <li>
                <Link to="/about" className="hover:text-teal-400 transition cursor-pointer">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-teal-400 transition cursor-pointer">
                  Contact
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-teal-400 transition cursor-pointer">
                  Create Account
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-teal-400 transition cursor-pointer">
                  Login
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className="text-white font-semibold mb-3 md:mb-4 text-base md:text-lg">Contact</h4>
            <ul className="space-y-2 md:space-y-3 text-sm">
              <li className="flex items-center gap-2">
                <MessageCircle className="w-4 h-4 text-teal-400" />
                <span>24/7 Support</span>
              </li>
              <li>
                <a href="tel:+91-XXXXXXXXXX" className="hover:text-teal-400 transition cursor-pointer">
                  +91-XXXXXXXXXX
                </a>
              </li>
              <li>
                <a href="mailto:support@protonlabs.com" className="hover:text-teal-400 transition cursor-pointer">
                  support@protonlabs.com
                </a>
              </li>
              <li className="text-gray-500 text-xs">
                Monday - Saturday<br />9:00 AM - 6:00 PM IST
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-gray-800 pt-6 md:pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-3 md:gap-4">
            <p className="text-xs md:text-sm text-gray-400">
              &copy; 2024 ProtonLabs. All rights reserved.
            </p>
            <div className="flex flex-wrap justify-center gap-4 md:gap-6 text-xs md:text-sm">
              <Link to="/privacy" className="hover:text-teal-400 transition cursor-pointer">
                Privacy Policy
              </Link>
              <Link to="/terms" className="hover:text-teal-400 transition cursor-pointer">
                Terms of Service
              </Link>
              <Link to="/shipping" className="hover:text-teal-400 transition cursor-pointer">
                Shipping Policy
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
