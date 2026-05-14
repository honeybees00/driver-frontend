// © Christina Ortiz. All rights reserved.
import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { routesApi } from '../api/api';
import { getRouteColor } from '../utils/routeColor';
import { getRatingData, saveMyRating } from '../utils/ratings';
import { StarDisplay, StarInput } from '../components/StarRating';
import './Page.css';

export default function RouteDetails() {
  const { id } = useParams();
  const [route, setRoute] = useState(null);
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [ratingData, setRatingData] = useState(null);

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
      setRatingData(getRatingData(routeData.route_id));
    } catch {
      setError('Failed to load route details.');
    } finally {
      setLoading(false);
    }
  }

  function handleRate(stars) {
    saveMyRating(route.route_id, stars);
    setRatingData(getRatingData(route.route_id));
  }

  if (loading) return <div className="page"><p className="empty">Loading…</p></div>;
  if (error)   return <div className="page"><p className="error">{error}</p></div>;
  if (!route)  return null;

  const color = getRouteColor(route.route_id);
  const totalWeight = packages.reduce((sum, p) => sum + (p.weight || 0), 0);

  // Build star distribution from others + my rating
  const allRatings = ratingData.myRating > 0
    ? [...ratingData.others, ratingData.myRating]
    : ratingData.others;
  const dist = [5, 4, 3, 2, 1].map((star) => ({
    star,
    count: allRatings.filter((r) => r === star).length,
  }));

  return (
    <div className="page">
      <div className="detail-header">
        <Link to="/routes" className="back-link">← Back to Routes</Link>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <span className="route-dot" style={{ background: color.border, '--route-glow': color.glow, width: 14, height: 14 }} />
          <h1 style={{ margin: 0, color: color.label }}>Route #{route.route_id}</h1>
        </div>
      </div>

      {/* Route info card */}
      <section
        className="card route-card"
        style={{ '--route-border': color.border, '--route-glow': color.glow }}
      >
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

        {/* Ratings panel */}
        <div className="ratings-section">
          <h3>Community Ratings</h3>
          <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap', alignItems: 'flex-start' }}>

            {/* Average + your rating */}
            <div>
              <div style={{ fontSize: '2.5rem', fontWeight: 700, color: color.label, lineHeight: 1 }}>
                {ratingData.avg.toFixed(1)}
              </div>
              <StarDisplay rating={ratingData.avg} count={ratingData.count} color={color.border} />
              <div style={{ marginTop: '0.75rem' }}>
                <p className="my-rating-label">Your rating:</p>
                <StarInput value={ratingData.myRating} onChange={handleRate} color={color.border} />
                {ratingData.myRating === 0 && (
                  <span style={{ fontSize: '0.75rem', color: '#6b6b6b', marginLeft: '0.5rem' }}>not rated yet</span>
                )}
              </div>
            </div>

            {/* Star distribution bar chart */}
            <div className="ratings-breakdown" style={{ flex: 1, minWidth: 180 }}>
              {dist.map(({ star, count }) => (
                <div key={star} className="rating-row">
                  <span style={{ width: 12, color: color.label }}>{star}</span>
                  <span style={{ color: color.border, fontSize: '0.85rem' }}>★</span>
                  <div className="rating-bar-wrap">
                    <div
                      className="rating-bar-fill"
                      style={{
                        width: allRatings.length > 0 ? `${(count / allRatings.length) * 100}%` : '0%',
                        background: color.border,
                      }}
                    />
                  </div>
                  <span style={{ width: 16, textAlign: 'right' }}>{count}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Packages table */}
      <section
        className="card route-card"
        style={{ '--route-border': color.border, '--route-glow': color.glow }}
      >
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
