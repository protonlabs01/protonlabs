import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { authService } from '../services/auth.service';

interface User {
  id: number;
  email: string;
  role: 'customer' | 'admin';
}

interface Customer {
  id: number;
  organizationName: string;
  hasCredit: boolean;
}

interface AuthContextType {
  user: User | null;
  customer: Customer | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string, type: 'customer' | 'admin') => Promise<void>;
  logout: () => void;
  register: (data: RegisterData) => Promise<void>;
}

interface RegisterData {
  organizationName: string;
  contactPerson: string;
  email: string;
  phone: string;
  password: string;
  gstin: string;
  billingAddress: {
    line1: string;
    line2?: string;
    city: string;
    state: string;
    pincode: string;
  };
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    const storedUser = localStorage.getItem('user');
    const storedCustomer = localStorage.getItem('customer');

    if (token && storedUser) {
      setUser(JSON.parse(storedUser));
      if (storedCustomer) {
        setCustomer(JSON.parse(storedCustomer));
      }
    }

    setIsLoading(false);
  }, []);

  const login = async (email: string, password: string, type: 'customer' | 'admin') => {
    const response = await authService.login(email, password, type);

    setUser(response.user);

    if (response.customer) {
      setCustomer(response.customer);
      localStorage.setItem('customer', JSON.stringify(response.customer));
    }

    if (response.accessToken) {
      localStorage.setItem('accessToken', response.accessToken);
      localStorage.setItem('refreshToken', response.refreshToken);
    }

    localStorage.setItem('user', JSON.stringify(response.user));
  };

  const logout = () => {
    setUser(null);
    setCustomer(null);
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
    localStorage.removeItem('customer');
  };

  const register = async (data: RegisterData) => {
    await authService.register(data);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        customer,
        isAuthenticated: !!user,
        isLoading,
        login,
        logout,
        register,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
