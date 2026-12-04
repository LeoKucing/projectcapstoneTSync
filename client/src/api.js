// Tsync REST API Client with resilient local caching

const rawBase = import.meta.env.VITE_API_URL || '/api';
const API_BASE = rawBase.replace(/\/+$/, '');

// Fallback seed data if offline on first load
const FALLBACK_KEY = 'tsync_offline_data_v1';

const TOKEN_KEY = 'tsync_auth_token';

function getStoredToken() {
  try {
    return localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY) || null;
  } catch {
    return null;
  }
}

function saveToken(token, remember = true) {
  try {
    localStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(TOKEN_KEY);
    if (!token) return;
    if (remember) {
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      sessionStorage.setItem(TOKEN_KEY, token);
    }
  } catch (e) {
    console.error('Token storage failed:', e);
  }
}

function authHeaders(extra = {}) {
  const token = getStoredToken();
  return token ? { Authorization: `Bearer ${token}`, ...extra } : { ...extra };
}

function getLocalCache() {
  try {
    const raw = localStorage.getItem(FALLBACK_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function setLocalCache(data) {
  try {
    localStorage.setItem(FALLBACK_KEY, JSON.stringify(data));
  } catch (e) {
    console.error('LocalStorage write failed:', e);
  }
}

export const api = {
  // Auth
  hasToken() {
    return Boolean(getStoredToken());
  },

  async login(email, password, remember = true) {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'Email atau password salah.');
    saveToken(data.token, remember);
    return data;
  },

  async register(payload, remember = true) {
    const res = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'Gagal mendaftarkan akun.');
    saveToken(data.token, remember);
    return data;
  },

  async getMe() {
    const token = getStoredToken();
    if (!token) return null;
    try {
      const res = await fetch(`${API_BASE}/auth/me`, {
        headers: authHeaders()
      });
      if (!res.ok) {
        saveToken(null);
        return null;
      }
      const data = await res.json();
      return data.user || null;
    } catch {
      return null;
    }
  },

  async changePassword(currentPassword, newPassword) {
    const res = await fetch(`${API_BASE}/auth/change-password`, {
      method: 'POST',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ currentPassword, newPassword })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'Gagal mengubah password.');
    return data;
  },

  logout() {
    saveToken(null);
  },

  // Check health & database mode
  async getHealth() {
    try {
      const res = await fetch(`${API_BASE}/health`);
      if (!res.ok) throw new Error('Health check non-200');
      return await res.json();
    } catch {
      return {
        status: 'offline',
        appName: 'Tsync',
        database: 'Local Prototype Storage (Offline Mode)'
      };
    }
  },

  // Tasks
  async getTasks(projectId = 'all') {
    try {
      const url = projectId && projectId !== 'all' ? `${API_BASE}/tasks?projectId=${projectId}` : `${API_BASE}/tasks`;
      const res = await fetch(url, { headers: authHeaders() });
      if (!res.ok) throw new Error('Failed to fetch tasks');
      const data = await res.json();
      return data;
    } catch (e) {
      console.warn('API getTasks failed, using local cache:', e.message);
      const cache = getLocalCache();
      return cache?.tasks || [];
    }
  },

  async createTask(taskData) {
    try {
      const res = await fetch(`${API_BASE}/tasks`, {
        method: 'POST',
        headers: authHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify(taskData)
      });
      if (!res.ok) throw new Error('Failed to create task');
      return await res.json();
    } catch (e) {
      console.warn('API createTask failed, fallback local update');
      const newTask = {
        id: `task-${Date.now()}`,
        ...taskData,
        createdAt: new Date().toISOString()
      };
      return newTask;
    }
  },

  async updateTask(id, updates) {
    try {
      const res = await fetch(`${API_BASE}/tasks/${id}`, {
        method: 'PUT',
        headers: authHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify(updates)
      });
      if (!res.ok) throw new Error('Failed to update task');
      return await res.json();
    } catch (e) {
      console.warn('API updateTask failed, returning optimistic object');
      return { id, ...updates };
    }
  },

  async updateTaskStatus(id, status, position) {
    try {
      const res = await fetch(`${API_BASE}/tasks/${id}/status`, {
        method: 'PATCH',
        headers: authHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ status, position })
      });
      if (!res.ok) throw new Error('Failed to update task status');
      return await res.json();
    } catch (e) {
      console.warn('API updateTaskStatus failed, returning optimistic object');
      return { id, status, position };
    }
  },

  async deleteTask(id) {
    try {
      const res = await fetch(`${API_BASE}/tasks/${id}`, { method: 'DELETE', headers: authHeaders() });
      if (!res.ok) throw new Error('Failed to delete task');
      return await res.json();
    } catch (e) {
      return { message: 'Deleted locally', id };
    }
  },

  // Projects
  async getProjects() {
    try {
      const res = await fetch(`${API_BASE}/projects`, { headers: authHeaders() });
      if (!res.ok) throw new Error('Failed to fetch projects');
      return await res.json();
    } catch (e) {
      return [];
    }
  },

  async createProject(projectData) {
    try {
      const res = await fetch(`${API_BASE}/projects`, {
        method: 'POST',
        headers: authHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify(projectData)
      });
      if (!res.ok) throw new Error('Failed to create project');
      return await res.json();
    } catch (e) {
      return { id: `proj-${Date.now()}`, ...projectData };
    }
  },

  // Members
  async getMembers() {
    try {
      const res = await fetch(`${API_BASE}/members`, { headers: authHeaders() });
      if (!res.ok) throw new Error('Failed to fetch members');
      return await res.json();
    } catch (e) {
      return [];
    }
  },

  async addMember(memberData) {
    const res = await fetch(`${API_BASE}/members`, {
      method: 'POST',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(memberData)
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'Failed to add member');
    return data;
  },

  // Analytics & Activities
  async getAnalytics() {
    try {
      const res = await fetch(`${API_BASE}/analytics`, { headers: authHeaders() });
      if (!res.ok) throw new Error('Failed to fetch analytics');
      return await res.json();
    } catch (e) {
      return null;
    }
  },

  async getActivities() {
    try {
      const res = await fetch(`${API_BASE}/analytics/activities`, { headers: authHeaders() });
      if (!res.ok) throw new Error('Failed to fetch activities');
      return await res.json();
    } catch (e) {
      return [];
    }
  }
};
