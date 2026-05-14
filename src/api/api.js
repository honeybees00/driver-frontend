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
  list: () => request('/driver/'),
  create: (data) => request('/driver/', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => request(`/driver/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  remove: (id) => request(`/driver/${id}`, { method: 'DELETE' }),
};

export const vehiclesApi = {
  list: () => request('/vehicle/'),
  create: (data) => request('/vehicle/', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => request(`/vehicle/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  remove: (id) => request(`/vehicle/${id}`, { method: 'DELETE' }),
};

export const routesApi = {
  list: () => request('/routes/'),
  // No GET /routes/:id endpoint — fetch all and find by id
  get: async (id) => {
    const all = await request('/routes/');
    const found = all.find((r) => String(r.route_id) === String(id));
    if (!found) throw new Error('Route not found');
    return found;
  },
  create: (data) => request('/routes/', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => request(`/routes/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  remove: (id) => request(`/routes/${id}`, { method: 'DELETE' }),
  // No /routes/:id/packages endpoint — fetch all packages and filter client-side
  packages: async (id) => {
    const all = await request('/packages/');
    return all.filter((p) => String(p.route_id) === String(id));
  },
};

export const packagesApi = {
  list: () => request('/packages/'),
  create: (data) => request('/packages/', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => request(`/packages/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  remove: (id) => request(`/packages/${id}`, { method: 'DELETE' }),
};
