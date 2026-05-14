const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

async function request(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

export const driversApi = {
  list: () => request('/drivers'),
  create: (data) => request('/drivers', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => request(`/drivers/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  remove: (id) => request(`/drivers/${id}`, { method: 'DELETE' }),
};

export const vehiclesApi = {
  list: () => request('/vehicles'),
  create: (data) => request('/vehicles', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => request(`/vehicles/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  remove: (id) => request(`/vehicles/${id}`, { method: 'DELETE' }),
};

export const routesApi = {
  list: () => request('/routes'),
  get: (id) => request(`/routes/${id}`),
  create: (data) => request('/routes', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => request(`/routes/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  remove: (id) => request(`/routes/${id}`, { method: 'DELETE' }),
  packages: (id) => request(`/routes/${id}/packages`),
};

export const packagesApi = {
  list: () => request('/packages'),
  create: (data) => request('/packages', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => request(`/packages/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  remove: (id) => request(`/packages/${id}`, { method: 'DELETE' }),
};
