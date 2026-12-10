import axios from 'axios';

const TOKEN_KEY = 'compyler_token';

function resolveApiBaseUrl() {
  const raw = import.meta.env.VITE_API_URL;
  if (!raw) return '/api';
  const trimmed = String(raw).trim().replace(/\/+$/, '');
  return trimmed.endsWith('/api') ? trimmed : `${trimmed}/api`;
}

const api = axios.create({
  baseURL: resolveApiBaseUrl(),
  timeout: 25000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export function setAuthToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

export function getAuthToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export async function demoLogin() {
  const { data } = await api.post('/auth/demo');
  setAuthToken(data.token);
  return data.user;
}

export async function loginUser(email, password) {
  const { data } = await api.post('/auth/login', { email, password });
  setAuthToken(data.token);
  return data.user;
}

export async function registerUser(name, email, password) {
  const { data } = await api.post('/auth/register', { name, email, password });
  setAuthToken(data.token);
  return data.user;
}

export async function fetchCurrentUser() {
  const { data } = await api.get('/auth/me');
  return data.user;
}

export async function fetchHealth() {
  const { data } = await api.get('/health');
  return data;
}

export async function fetchProblems() {
  const { data } = await api.get('/problems');
  return data.problems;
}

export async function fetchDag(userId = 'student_01') {
  const { data } = await api.get('/dag', { params: { userId } });
  return data;
}

export async function fetchSubmissions(userId = 'student_01', problemId = null) {
  const params = { userId };
  if (problemId) params.problemId = problemId;
  const { data } = await api.get('/submissions', { params });
  return data.submissions;
}

export async function runCode(problemId, code) {
  const { data } = await api.post('/run', { problemId, code });
  return data;
}

export async function submitCode(problemId, code, userId = 'student_01', integrity = null) {
  const { data } = await api.post('/submit', { userId, problemId, code, integrity });
  return data;
}

export async function resetDemoUser(userId = 'student_01') {
  const { data } = await api.post('/user/reset', { userId });
  return data;
}

export async function fetchDiagnosticQuiz() {
  const { data } = await api.get('/quiz');
  return data;
}

export async function submitDiagnosticQuiz({ answers, acknowledgedHonesty, userId }) {
  const { data } = await api.post('/quiz/submit', {
    answers,
    acknowledgedHonesty,
    userId,
  });
  return data;
}
