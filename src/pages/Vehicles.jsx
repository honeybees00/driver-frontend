import { useState, useEffect } from 'react';
import { vehiclesApi } from '../api/api';
import './Page.css';

const emptyForm = { license_plate: '', model: '' };

export default function Vehicles() {
  const [vehicles, setVehicles] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => { fetchVehicles(); }, []);

  async function fetchVehicles() {
    try {
      const data = await vehiclesApi.list();
      setVehicles(data);
    } catch {
      setError('Failed to load vehicles.');
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.license_plate.trim() || !form.model.trim()) return;
    setLoading(true);
    setError('');
    try {
      if (editingId !== null) {
        await vehiclesApi.update(editingId, form);
      } else {
        await vehiclesApi.create(form);
      }
      setForm(emptyForm);
      setEditingId(null);
      await fetchVehicles();
    } catch {
      setError('Failed to save vehicle.');
    } finally {
      setLoading(false);
    }
  }

  function startEdit(vehicle) {
    setEditingId(vehicle.id);
    setForm({ license_plate: vehicle.license_plate, model: vehicle.model });
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(emptyForm);
    setError('');
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this vehicle?')) return;
    setError('');
    try {
      await vehiclesApi.remove(id);
      await fetchVehicles();
    } catch {
      setError('Failed to delete vehicle.');
    }
  }

  return (
    <div className="page">
      <h1>Vehicle Management</h1>

      <section className="card">
        <h2>{editingId !== null ? 'Edit Vehicle' : 'Add New Vehicle'}</h2>
        {error && <p className="error">{error}</p>}
        <form onSubmit={handleSubmit} className="form">
          <div className="form-row">
            <label>
              License Plate
              <input
                type="text"
                placeholder="e.g. ABC-1234"
                value={form.license_plate}
                onChange={(e) => setForm({ ...form, license_plate: e.target.value })}
                required
              />
            </label>
            <label>
              Model
              <input
                type="text"
                placeholder="e.g. Toyota Corolla"
                value={form.model}
                onChange={(e) => setForm({ ...form, model: e.target.value })}
                required
              />
            </label>
          </div>
          <div className="form-actions">
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Saving…' : editingId !== null ? 'Update Vehicle' : 'Add Vehicle'}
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
        <h2>All Vehicles</h2>
        {vehicles.length === 0 ? (
          <p className="empty">No vehicles found. Add one above.</p>
        ) : (
          <div className="vehicle-grid">
            {vehicles.map((v) => (
              <div key={v.id} className={`vehicle-card ${editingId === v.id ? 'editing' : ''}`}>
                <div className="vehicle-plate">{v.license_plate}</div>
                <div className="vehicle-model">{v.model}</div>
                <div className="actions">
                  <button className="btn-edit" onClick={() => startEdit(v)}>Edit</button>
                  <button className="btn-delete" onClick={() => handleDelete(v.id)}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
