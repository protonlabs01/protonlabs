import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { accountService, CreditInfo } from '../services/account.service';

export function Dashboard() {
  const { user, customer, logout } = useAuth();
  const navigate = useNavigate();
  const [creditInfo, setCreditInfo] = useState<CreditInfo | null>(null);
  const [loadingCredit, setLoadingCredit] = useState(true);

  useEffect(() => {
    loadCreditInfo();
  }, []);

  const loadCreditInfo = async () => {
    try {
      const data = await accountService.getCreditInfo();
      setCreditInfo(data);
    } catch (error) {
      console.error('Failed to load credit info:', error);
    } finally {
      setLoadingCredit(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const formatCurrency = (amount: number) => {
    return `₹${Number(amount).toFixed(2)}`;
  };

  const formatPaymentTerms = (terms: string | null) => {
    if (!terms) return 'N/A';
    return terms.replace('net_', 'Net ') + ' days';
  };

  return (
    <div style={{ padding: '40px', maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
        <h1>Customer Dashboard</h1>
        <button
          onClick={handleLogout}
          style={{
            padding: '8px 16px',
            backgroundColor: '#dc3545',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
          }}
        >
          Logout
        </button>
      </div>

      <div
        style={{
          backgroundColor: '#f8f9fa',
          padding: '24px',
          borderRadius: '8px',
          marginBottom: '24px',
        }}
      >
        <h2 style={{ marginBottom: '16px' }}>Welcome, {customer?.organizationName}!</h2>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
          <div>
            <p style={{ margin: '8px 0', color: '#666' }}>
              <strong>Email:</strong> {user?.email}
            </p>
            <p style={{ margin: '8px 0', color: '#666' }}>
              <strong>Organization:</strong> {customer?.organizationName}
            </p>
          </div>
          <div>
            <p style={{ margin: '8px 0', color: '#666' }}>
              <strong>Credit Account:</strong> {customer?.hasCredit ? 'Active' : 'Not Active'}
            </p>
            <p style={{ margin: '8px 0', color: '#666' }}>
              <strong>Role:</strong> {user?.role}
            </p>
          </div>
        </div>
      </div>

      {creditInfo && creditInfo.has_credit && (
        <div
          style={{
            backgroundColor: 'white',
            padding: '24px',
            borderRadius: '8px',
            marginBottom: '24px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
          }}
        >
          <h2 style={{ marginBottom: '16px' }}>Credit Account</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}>
            <div
              style={{
                backgroundColor: '#e3f2fd',
                padding: '16px',
                borderRadius: '8px',
              }}
            >
              <p style={{ fontSize: '14px', color: '#666', marginBottom: '4px' }}>Credit Limit</p>
              <p style={{ fontSize: '24px', fontWeight: 'bold', color: '#1976d2' }}>
                {formatCurrency(creditInfo.credit_limit)}
              </p>
            </div>
            <div
              style={{
                backgroundColor: '#e8f5e9',
                padding: '16px',
                borderRadius: '8px',
              }}
            >
              <p style={{ fontSize: '14px', color: '#666', marginBottom: '4px' }}>
                Available Credit
              </p>
              <p style={{ fontSize: '24px', fontWeight: 'bold', color: '#388e3c' }}>
                {formatCurrency(creditInfo.available_credit)}
              </p>
            </div>
            <div
              style={{
                backgroundColor: '#fff3e0',
                padding: '16px',
                borderRadius: '8px',
              }}
            >
              <p style={{ fontSize: '14px', color: '#666', marginBottom: '4px' }}>
                Outstanding Balance
              </p>
              <p style={{ fontSize: '24px', fontWeight: 'bold', color: '#f57c00' }}>
                {formatCurrency(creditInfo.outstanding_balance)}
              </p>
            </div>
            <div
              style={{
                backgroundColor: '#f5f5f5',
                padding: '16px',
                borderRadius: '8px',
              }}
            >
              <p style={{ fontSize: '14px', color: '#666', marginBottom: '4px' }}>Payment Terms</p>
              <p style={{ fontSize: '24px', fontWeight: 'bold', color: '#333' }}>
                {formatPaymentTerms(creditInfo.payment_terms)}
              </p>
            </div>
          </div>
          {creditInfo.available_credit < creditInfo.credit_limit * 0.2 && (
            <div
              style={{
                marginTop: '16px',
                padding: '12px',
                backgroundColor: '#fff9e6',
                border: '1px solid #ffd966',
                borderRadius: '8px',
              }}
            >
              <p style={{ fontSize: '14px', color: '#8b6914', margin: 0 }}>
                ⚠️ Your available credit is running low. Please clear outstanding invoices or
                contact us to increase your limit.
              </p>
            </div>
          )}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '24px' }}>
        <div
          onClick={() => navigate('/products')}
          style={{
            backgroundColor: 'white',
            padding: '24px',
            borderRadius: '8px',
            cursor: 'pointer',
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
            transition: 'box-shadow 0.2s',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.boxShadow = '0 4px 6px rgba(0,0,0,0.15)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.1)';
          }}
        >
          <h3 style={{ marginBottom: '8px' }}>Browse Products</h3>
          <p style={{ color: '#666', margin: 0 }}>
            View our complete catalog of chemical products
          </p>
        </div>

        <div
          onClick={() => navigate('/orders')}
          style={{
            backgroundColor: 'white',
            padding: '24px',
            borderRadius: '8px',
            cursor: 'pointer',
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
            transition: 'box-shadow 0.2s',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.boxShadow = '0 4px 6px rgba(0,0,0,0.15)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.1)';
          }}
        >
          <h3 style={{ marginBottom: '8px' }}>My Orders</h3>
          <p style={{ color: '#666', margin: 0 }}>View your order history and track shipments</p>
        </div>

        <div
          onClick={() => navigate('/favorites')}
          style={{
            backgroundColor: 'white',
            padding: '24px',
            borderRadius: '8px',
            cursor: 'pointer',
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
            transition: 'box-shadow 0.2s',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.boxShadow = '0 4px 6px rgba(0,0,0,0.15)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.1)';
          }}
        >
          <h3 style={{ marginBottom: '8px' }}>My Favorites</h3>
          <p style={{ color: '#666', margin: 0 }}>View and manage your saved products</p>
        </div>
      </div>
    </div>
  );
}
