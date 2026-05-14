import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { routesApi } from '../api/api';
import './Page.css';

const STATUS_COLOR = {
  'pending': '#f9e2af',
  'in-transit': '#89b4fa',
  'delivered': '#a6e3a1',
  'failed': '#f38ba8',
};

export default function RouteDetails() {
  const { id } = useParams();
  const [route, setRoute] = useState(null);
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    fetchDetails();
  }, [id]);

  async function fetchDetails() {
    setLoading(true);
    setError('');
    try {
      const [routeData, pkgData] = await Promise.all([
        routesApi.get(id),
        routesApi.packages(id),
      ]);
      setRoute(routeData);
      setPackages(pkgData);
    } catch {
      setError('Failed to load route details.');
    } finally {
      setLoading(false);
    }
  }

  if (loading) return <div className="page"><p className="empty">Loading…</p></div>;
  if (error) return <div className="page"><p className="error">{error}</p></div>;
  if (!route) return null;

  const statusCounts = packages.reduce((acc, p) => {
    const key = p.status || 'Unknown';
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className="page">
      <div className="detail-header">
        <Link to="/routes" className="back-link">← Back to Routes</Link>
        <h1>Route #{route.id}</h1>
      </div>

      <section className="card">
        <h2>Route Info</h2>
        <div className="info-grid">
          <div className="info-item">
            <span className="info-label">Service Zone</span>
            <span className="info-value">{route.service_zone}</span>
          </div>
          <div className="info-item">
            <span className="info-label">Date</span>
            <span className="info-value">{route.date}</span>
          </div>
          <div className="info-item">
            <span className="info-label">Total Packages</span>
            <span className="info-value">{packages.length}</span>
          </div>
        </div>

        {packages.length > 0 && (
          <div className="status-summary">
            {Object.entries(statusCounts).map(([status, count]) => (
              <span
                key={status}
                className="status-pill"
                style={{ color: STATUS_COLOR[status.toLowerCase().replace(' ', '-')] || '#cdd6f4' }}
              >
                {status}: {count}
              </span>
            ))}
          </div>
        )}
      </section>

      <section className="card">
        <h2>Packages on this Route</h2>
        {packages.length === 0 ? (
          <p className="empty">No packages assigned to this route yet.</p>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Description</th>
                <th>Weight</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {packages.map((p) => (
                <tr key={p.id}>
                  <td>{p.id}</td>
                  <td>{p.description}</td>
                  <td>{p.weight != null ? `${p.weight} kg` : '—'}</td>
                  <td>
                    <span
                      className={`status-badge status-${p.status?.toLowerCase().replace(' ', '-')}`}
                    >
                      {p.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}
