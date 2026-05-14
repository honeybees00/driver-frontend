import { useState, useEffect } from 'react';
import { vehiclesApi, driversApi } from '../api/api';
import './Page.css';

const emptyForm = { license_plate: '', model: '', driver_id: '' };

function validate(form) {
  const errors = {};
  if (!form.license_plate.trim()) errors.license_plate = 'License plate is required.';
  if (!form.model.trim()) errors.model = 'Model is required.';
  if (!form.driver_id) errors.driver_id = 'Driver is required (foreign key cannot be null).';
  return errors;
}

export default function Vehicles() {
  const [vehicles, setVehicles] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [editingId, setEditingId] = useState(null);
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchVehicles();
    fetchDrivers();
  }, []);

  async function fetchVehicles() {
    try {
      const data = await vehiclesApi.list();
      setVehicles(data);
    } catch {
      setApiError('Failed to load vehicles.');
    }
  }

  async function fetchDrivers() {
    try {
      const data = await driversApi.list();
      setDrivers(data);
    } catch {
      setApiError('Failed to load drivers for dropdown.');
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
      license_plate: form.license_plate.trim(),
      model: form.model.trim(),
      driver_id: Number(form.driver_id),
    };
    try {
      if (editingId !== null) {
        await vehiclesApi.update(editingId, payload);
      } else {
        await vehiclesApi.create(payload);
      }
      setForm(emptyForm);
      setErrors({});
      setEditingId(null);
      await fetchVehicles();
    } catch {
      setApiError('Failed to save vehicle. Driver may already be assigned to another vehicle.');
    } finally {
      setLoading(false);
    }
  }

  function startEdit(vehicle) {
    setEditingId(vehicle.vehicle_id);
    setForm({
      license_plate: vehicle.license_plate,
      model: vehicle.model,
      driver_id: String(vehicle.driver_id),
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
    if (!window.confirm('Delete this vehicle?')) return;
    setApiError('');
    try {
      await vehiclesApi.remove(id);
      await fetchVehicles();
    } catch {
      setApiError('Failed to delete vehicle.');
    }
  }

  function driverName(id) {
    const d = drivers.find((d) => d.driver_id === id);
    return d ? `#${d.driver_id} — ${d.name}` : `Driver #${id}`;
  }

  return (
    <div className="page">
      <h1>Vehicle Management</h1>

      <section className="card">
        <h2>{editingId !== null ? 'Edit Vehicle' : 'Add New Vehicle'}</h2>
        {apiError && <p className="error">{apiError}</p>}
        <form onSubmit={handleSubmit} className="form" noValidate>
          <div className="form-row">
            <label>
              License Plate <span className="required">*</span>
              <input
                type="text"
                name="license_plate"
                placeholder="e.g. ABC-1234"
                value={form.license_plate}
                onChange={handleChange}
              />
              {errors.license_plate && <span className="field-error">{errors.license_plate}</span>}
            </label>
            <label>
              Model <span className="required">*</span>
              <input
                type="text"
                name="model"
                placeholder="e.g. Ford Transit"
                value={form.model}
                onChange={handleChange}
              />
              {errors.model && <span className="field-error">{errors.model}</span>}
            </label>
            <label>
              Driver <span className="required">*</span>
              <select name="driver_id" value={form.driver_id} onChange={handleChange}>
                <option value="">— Select a driver —</option>
                {drivers.map((d) => (
                  <option key={d.driver_id} value={d.driver_id}>
                    #{d.driver_id} — {d.name}
                  </option>
                ))}
              </select>
              {errors.driver_id && <span className="field-error">{errors.driver_id}</span>}
            </label>
          </div>
          <div className="form-actions">
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Saving…' : editingId !== null ? 'Update Vehicle' : 'Add Vehicle'}
            </button>
            {editingId !== null && (
              <button type="button" className="btn-secondary" onClick={cancelEdit}>Cancel</button>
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
              <div key={v.vehicle_id} className={`vehicle-card ${editingId === v.vehicle_id ? 'editing' : ''}`}>
                <div className="vehicle-plate">{v.license_plate}</div>
                <div className="vehicle-model">{v.model}</div>
                <div className="vehicle-driver">{driverName(v.driver_id)}</div>
                <div className="actions">
                  <button className="btn-edit" onClick={() => startEdit(v)}>Edit</button>
                  <button className="btn-delete" onClick={() => handleDelete(v.vehicle_id)}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
