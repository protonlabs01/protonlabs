import { useState, useEffect } from 'react';

interface HealthStatus {
  status: string;
  database: string;
  timestamp: string;
}

function App() {
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/health')
      .then((res) => res.json())
      .then((data) => {
        setHealth(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  return (
    <div style={{ fontFamily: 'sans-serif', maxWidth: '800px', margin: '50px auto', padding: '20px' }}>
      <h1 style={{ color: '#0066CC' }}>ProtonLabs - Chemical Supply Platform</h1>
      <p style={{ color: '#666' }}>B2B E-commerce for Labs and Hospitals</p>

      <div style={{
        marginTop: '30px',
        padding: '20px',
        border: '1px solid #e0e0e0',
        borderRadius: '8px',
        backgroundColor: '#f7f9fc'
      }}>
        <h2>Backend Health Status</h2>
        {loading && <p>Checking backend connection...</p>}
        {error && <p style={{ color: 'red' }}>Error: {error}</p>}
        {health && (
          <div>
            <p>
              <strong>Status:</strong>{' '}
              <span style={{ color: health.status === 'healthy' ? 'green' : 'red' }}>
                {health.status}
              </span>
            </p>
            <p>
              <strong>Database:</strong>{' '}
              <span style={{ color: health.database === 'connected' ? 'green' : 'red' }}>
                {health.database}
              </span>
            </p>
            <p><strong>Timestamp:</strong> {new Date(health.timestamp).toLocaleString()}</p>
          </div>
        )}
      </div>

      <div style={{ marginTop: '30px', color: '#666', fontSize: '14px' }}>
        <p>✅ Project foundation is set up successfully!</p>
        <ul style={{ lineHeight: '1.8' }}>
          <li>Backend: Node.js + TypeScript + Express</li>
          <li>Database: PostgreSQL with Kysely</li>
          <li>Frontend: React + TypeScript + Vite</li>
          <li>Ready for feature development</li>
        </ul>
      </div>
    </div>
  );
}

export default App;
