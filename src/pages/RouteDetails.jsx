import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { routesApi } from '../api/api';
import './Page.css';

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
      // routesApi.get filters from full list; routesApi.packages filters /packages/ by route_id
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

  const totalWeight = packages.reduce((sum, p) => sum + (p.weight || 0), 0);

  return (
    <div className="page">
      <div className="detail-header">
        <Link to="/routes" className="back-link">← Back to Routes</Link>
        <h1>Route #{route.route_id}</h1>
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
            <span className="info-label">Driver ID</span>
            <span className="info-value">#{route.driver_id}</span>
          </div>
          <div className="info-item">
            <span className="info-label">Total Packages</span>
            <span className="info-value">{packages.length}</span>
          </div>
          <div className="info-item">
            <span className="info-label">Total Weight</span>
            <span className="info-value">{totalWeight} kg</span>
          </div>
        </div>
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
              </tr>
            </thead>
            <tbody>
              {packages.map((p) => (
                <tr key={p.package_id}>
                  <td>{p.package_id}</td>
                  <td>{p.description}</td>
                  <td>{p.weight} kg</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}
