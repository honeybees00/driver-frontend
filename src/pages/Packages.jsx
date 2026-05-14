import { useState, useEffect } from 'react';
import { packagesApi, routesApi } from '../api/api';
import './Page.css';

const STATUS_OPTIONS = ['Pending', 'In Transit', 'Delivered', 'Failed'];

const emptyForm = { route_id: '', description: '', weight: '', status: '' };

function validate(form) {
  const errors = {};
  if (!form.route_id) errors.route_id = 'Route is required (foreign key cannot be null).';
  if (!form.description.trim()) errors.description = 'Description is required.';
  if (!form.status) errors.status = 'Status is required.';
  if (form.weight !== '' && (isNaN(Number(form.weight)) || Number(form.weight) < 0)) {
    errors.weight = 'Weight must be a positive number.';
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
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    setLoading(true);
    setApiError('');
    const payload = {
      route_id: Number(form.route_id),
      description: form.description.trim(),
      status: form.status,
      ...(form.weight !== '' && { weight: Number(form.weight) }),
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
    setEditingId(pkg.id);
    setForm({
      route_id: String(pkg.route_id),
      description: pkg.description,
      weight: pkg.weight != null ? String(pkg.weight) : '',
      status: pkg.status,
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
    const r = routes.find((r) => r.id === id);
    return r ? `#${r.id} — ${r.service_zone} (${r.date})` : `Route #${id}`;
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
                  <option key={r.id} value={r.id}>
                    #{r.id} — {r.service_zone} ({r.date})
                  </option>
                ))}
              </select>
              {errors.route_id && <span className="field-error">{errors.route_id}</span>}
            </label>
            <label>
              Status <span className="required">*</span>
              <select name="status" value={form.status} onChange={handleChange}>
                <option value="">— Select status —</option>
                {STATUS_OPTIONS.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
              {errors.status && <span className="field-error">{errors.status}</span>}
            </label>
          </div>
          <div className="form-row">
            <label style={{ flex: 2 }}>
              Description <span className="required">*</span>
              <input
                type="text"
                name="description"
                placeholder="e.g. Electronics box, fragile"
                value={form.description}
                onChange={handleChange}
              />
              {errors.description && <span className="field-error">{errors.description}</span>}
            </label>
            <label>
              Weight (kg)
              <input
                type="number"
                name="weight"
                placeholder="e.g. 2.5"
                min="0"
                step="0.1"
                value={form.weight}
                onChange={handleChange}
              />
              {errors.weight && <span className="field-error">{errors.weight}</span>}
            </label>
          </div>
          <div className="form-actions">
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Saving…' : editingId !== null ? 'Update Package' : 'Add Package'}
            </button>
            {editingId !== null && (
              <button type="button" className="btn-secondary" onClick={cancelEdit}>
                Cancel
              </button>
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
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {packages.map((p) => (
                <tr key={p.id} className={editingId === p.id ? 'editing' : ''}>
                  <td>{p.id}</td>
                  <td><span className="badge">{routeLabel(p.route_id)}</span></td>
                  <td>{p.description}</td>
                  <td>{p.weight != null ? `${p.weight} kg` : '—'}</td>
                  <td><span className={`status-badge status-${p.status?.toLowerCase().replace(' ', '-')}`}>{p.status}</span></td>
                  <td className="actions">
                    <button className="btn-edit" onClick={() => startEdit(p)}>Edit</button>
                    <button className="btn-delete" onClick={() => handleDelete(p.id)}>Delete</button>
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
