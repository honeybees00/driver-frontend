import { useState, useEffect } from 'react';
import { packagesApi, routesApi } from '../api/api';
import './Page.css';

const emptyForm = { route_id: '', description: '', weight: '' };

function validate(form) {
  const errors = {};
  if (!form.route_id) errors.route_id = 'Route is required (foreign key cannot be null).';
  if (!form.description.trim()) errors.description = 'Description is required.';
  if (form.description.trim().length > 75) errors.description = 'Description must be 75 characters or fewer.';
  if (!form.weight) errors.weight = 'Weight is required.';
  else if (!Number.isInteger(Number(form.weight)) || Number(form.weight) <= 0) {
    errors.weight = 'Weight must be a positive whole number.';
  }
  return errors;
}

export default function Packages() {
  const [packages, setPackages] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [editingId, setEditingId] = useState(null);
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchPackages();
    fetchRoutes();
  }, []);

  async function fetchPackages() {
    try {
      const data = await packagesApi.list();
      setPackages(data);
    } catch {
      setApiError('Failed to load packages.');
    }
  }

  async function fetchRoutes() {
    try {
      const data = await routesApi.list();
      setRoutes(data);
    } catch {
      setApiError('Failed to load routes for dropdown.');
    }
  }

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const validationErrors = validate(form);
    if (Object.keys(validationErrors).length > 0) { setErrors(validationErrors); return; }
    setLoading(true);
    setApiError('');
    const payload = {
      route_id: Number(form.route_id),
      description: form.description.trim(),
      weight: Number(form.weight),
    };
    try {
      if (editingId !== null) {
        await packagesApi.update(editingId, payload);
      } else {
        await packagesApi.create(payload);
      }
      setForm(emptyForm);
      setErrors({});
      setEditingId(null);
      await fetchPackages();
    } catch {
      setApiError('Failed to save package.');
    } finally {
      setLoading(false);
    }
  }

  function startEdit(pkg) {
    setEditingId(pkg.package_id);
    setForm({
      route_id: String(pkg.route_id),
      description: pkg.description,
      weight: String(pkg.weight),
    });
    setErrors({});
    setApiError('');
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(emptyForm);
    setErrors({});
    setApiError('');
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this package?')) return;
    setApiError('');
    try {
      await packagesApi.remove(id);
      await fetchPackages();
    } catch {
      setApiError('Failed to delete package.');
    }
  }

  function routeLabel(id) {
    const r = routes.find((r) => String(r.route_id) === String(id));
    return r ? `#${r.route_id} — ${r.service_zone} (${r.date})` : `Route #${id}`;
  }

  return (
    <div className="page">
      <h1>Package Management</h1>

      <section className="card">
        <h2>{editingId !== null ? 'Edit Package' : 'Add New Package'}</h2>
        {apiError && <p className="error">{apiError}</p>}
        <form onSubmit={handleSubmit} className="form" noValidate>
          <div className="form-row">
            <label>
              Route <span className="required">*</span>
              <select name="route_id" value={form.route_id} onChange={handleChange}>
                <option value="">— Select a route —</option>
                {routes.map((r) => (
                  <option key={r.route_id} value={r.route_id}>
                    #{r.route_id} — {r.service_zone} ({r.date})
                  </option>
                ))}
              </select>
              {errors.route_id && <span className="field-error">{errors.route_id}</span>}
            </label>
            <label>
              Weight (kg) <span className="required">*</span>
              <input
                type="number"
                name="weight"
                placeholder="e.g. 5"
                min="1"
                step="1"
                value={form.weight}
                onChange={handleChange}
              />
              {errors.weight && <span className="field-error">{errors.weight}</span>}
            </label>
          </div>
          <div className="form-row">
            <label style={{ flex: 1 }}>
              Description <span className="required">*</span>
              <input
                type="text"
                name="description"
                placeholder="e.g. Electronics — fragile (max 75 chars)"
                maxLength={75}
                value={form.description}
                onChange={handleChange}
              />
              {errors.description && <span className="field-error">{errors.description}</span>}
            </label>
          </div>
          <div className="form-actions">
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Saving…' : editingId !== null ? 'Update Package' : 'Add Package'}
            </button>
            {editingId !== null && (
              <button type="button" className="btn-secondary" onClick={cancelEdit}>Cancel</button>
            )}
          </div>
        </form>
      </section>

      <section className="card">
        <h2>All Packages</h2>
        {packages.length === 0 ? (
          <p className="empty">No packages found. Add one above.</p>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Route</th>
                <th>Description</th>
                <th>Weight</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {packages.map((p) => (
                <tr key={p.package_id} className={editingId === p.package_id ? 'editing' : ''}>
                  <td>{p.package_id}</td>
                  <td><span className="badge">{routeLabel(p.route_id)}</span></td>
                  <td>{p.description}</td>
                  <td>{p.weight} kg</td>
                  <td className="actions">
                    <button className="btn-edit" onClick={() => startEdit(p)}>Edit</button>
                    <button className="btn-delete" onClick={() => handleDelete(p.package_id)}>Delete</button>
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
