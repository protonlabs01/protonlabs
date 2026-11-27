import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

export function Dashboard() {
  const { user, customer, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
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

      <div
        style={{
          border: '2px dashed #ddd',
          padding: '40px',
          borderRadius: '8px',
          textAlign: 'center',
          color: '#666',
        }}
      >
        <h3>Dashboard Features Coming Soon</h3>
        <p>Product catalog, orders, invoices, and more will be available here.</p>
      </div>
    </div>
  );
}
