import type { Project, User } from '../types';

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(`/api${path}`, {
    ...init,
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...init.headers },
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.message || `Request failed (${response.status})`);
  return body as T;
}

export const authService = {
  login: (email: string, password: string) => request<{ user: User }>('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  signup: (name: string, email: string, password: string) => request<{ user: User }>('/auth/register', { method: 'POST', body: JSON.stringify({ name, email, password }) }),
  loginAsDemo: () => request<{ user: User }>('/auth/demo', { method: 'POST' }),
  me: () => request<{ user: User }>('/auth/me'),
  logout: () => request<{ ok: true }>('/auth/logout', { method: 'POST' }),
};

export const projectService = {
  getByUser: async (_userId: string): Promise<Project[]> => request<Project[]>('/projects'),
  create: (_userId: string, data: Partial<Project>): Promise<Project> => request<Project>('/projects', { method: 'POST', body: JSON.stringify(data) }),
  update: (project: Project): Promise<Project> => request<Project>(`/projects/${encodeURIComponent(project.id)}`, { method: 'PATCH', body: JSON.stringify(project) }),
  delete: (projectId: string): Promise<void> => request<void>(`/projects/${encodeURIComponent(projectId)}`, { method: 'DELETE' }),
};
