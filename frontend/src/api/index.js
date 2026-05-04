import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || '/api';
const api = axios.create({ baseURL: API_URL });

api.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(res => res, err => {
  if (err.response?.status === 401) {
    localStorage.removeItem('token'); localStorage.removeItem('user');
    window.location.href = '/login';
  }
  return Promise.reject(err);
});

// Auth
export const signup = d => api.post('/auth/signup', d);
export const login = d => api.post('/auth/login', d);
export const getMe = () => api.get('/auth/me');

// Projects
export const getProjects = () => api.get('/projects');
export const getProject = id => api.get(`/projects/${id}`);
export const createProject = d => api.post('/projects', d);
export const updateProject = (id, d) => api.put(`/projects/${id}`, d);
export const deleteProject = id => api.delete(`/projects/${id}`);
export const addMember = (pid, d) => api.post(`/projects/${pid}/members`, d);
export const removeMember = (pid, uid) => api.delete(`/projects/${pid}/members/${uid}`);

// Tasks
export const getMyTasks = () => api.get('/tasks/my');
export const getProjectTasks = pid => api.get(`/tasks/project/${pid}`);
export const createTask = d => api.post('/tasks', d);
export const updateTask = (id, d) => api.put(`/tasks/${id}`, d);
export const deleteTask = id => api.delete(`/tasks/${id}`);

// Comments
export const getComments = tid => api.get(`/tasks/${tid}/comments`);
export const addComment = (tid, d) => api.post(`/tasks/${tid}/comments`, d);
export const updateComment = (tid, cid, d) => api.put(`/tasks/${tid}/comments/${cid}`, d);
export const deleteComment = (tid, cid) => api.delete(`/tasks/${tid}/comments/${cid}`);

// Sub-tasks
export const getSubtasks = tid => api.get(`/tasks/${tid}/subtasks`);
export const addSubtask = (tid, d) => api.post(`/tasks/${tid}/subtasks`, d);
export const updateSubtask = (tid, sid, d) => api.put(`/tasks/${tid}/subtasks/${sid}`, d);
export const deleteSubtask = (tid, sid) => api.delete(`/tasks/${tid}/subtasks/${sid}`);

// Time tracking
export const getTimeLogs = tid => api.get(`/tasks/${tid}/time`);
export const logTime = (tid, d) => api.post(`/tasks/${tid}/time`, d);
export const deleteTimeLog = (tid, lid) => api.delete(`/tasks/${tid}/time/${lid}`);

// Labels
export const getLabels = pid => api.get(`/tasks/labels/${pid}`);
export const createLabel = (pid, d) => api.post(`/tasks/labels/${pid}`, d);
export const addLabel = (tid, d) => api.post(`/tasks/${tid}/labels`, d);
export const removeLabel = (tid, lid) => api.delete(`/tasks/${tid}/labels/${lid}`);

// Watchers
export const watchTask = tid => api.post(`/tasks/${tid}/watch`);
export const unwatchTask = tid => api.delete(`/tasks/${tid}/watch`);

// Dashboard
export const getDashboard = () => api.get('/dashboard');

// Analytics
export const getProjectAnalytics = id => api.get(`/analytics/project/${id}`);
export const getGlobalAnalytics = () => api.get('/analytics/global');

// Notifications
export const getNotifications = () => api.get('/notifications');
export const markNotifRead = id => api.put(`/notifications/${id}/read`);
export const markAllRead = () => api.put('/notifications/read-all');
export const deleteNotif = id => api.delete(`/notifications/${id}`);

// Search
export const search = q => api.get(`/search?q=${encodeURIComponent(q)}`);

// Calendar
export const getCalendar = (year, month) => api.get(`/calendar?year=${year}&month=${month}`);

export default api;

