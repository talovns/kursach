const API_URL = import.meta.env.VITE_API_URL || '/api';

async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });

  if (!response.ok) {
    let message = 'Ошибка запроса к серверу';
    try {
      const data = await response.json();
      message = data.detail || data.message || message;
      if (Array.isArray(message)) {
        message = 'Проверьте корректность заполнения формы';
      }
    } catch {
      message = response.statusText || message;
    }
    throw new Error(message);
  }

  if (response.status === 204) return null;
  return response.json();
}

export const api = {
  getMountains: () => request('/mountains'),
  createMountain: (payload) => request('/mountains', { method: 'POST', body: JSON.stringify(payload) }),
  updateMountain: (id, payload) => request(`/mountains/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  getMountainGroups: (id) => request(`/mountains/${id}/groups`),

  getClimbers: () => request('/climbers'),
  createClimber: (payload) => request('/climbers', { method: 'POST', body: JSON.stringify(payload) }),
  getClimbersByPeriod: (start, end) => request(`/climbers/by-period?start_date=${start}&end_date=${end}`),

  getGroups: () => request('/groups'),
  createGroup: (payload) => request('/groups', { method: 'POST', body: JSON.stringify(payload) }),
  updateGroup: (id, payload) => request(`/groups/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  getGroupMembers: (id) => request(`/groups/${id}/members`),
  addGroupMember: (id, payload) => request(`/groups/${id}/members`, { method: 'POST', body: JSON.stringify(payload) }),
  deleteGroupMember: (groupId, memberId) => request(`/groups/${groupId}/members/${memberId}`, { method: 'DELETE' }),
  getGroupsByPeriod: (start, end) => request(`/groups/by-period?start_date=${start}&end_date=${end}`),

  getClimberAscents: () => request('/statistics/climber-ascents'),
  getClimberMountainStatuses: () => request('/statistics/climber-mountain-statuses'),
  getClimberPeriodStatuses: (start, end) => request(`/statistics/climber-period-statuses?start_date=${start}&end_date=${end}`),
  getMountainClimbers: () => request('/statistics/mountain-climbers'),
  getCompletedMountainClimbers: () => request('/statistics/completed-mountain-climbers'),
  getActivity: () => request('/activity'),
};
