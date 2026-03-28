import axios from 'axios';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_BACKEND_URL,
});

export const login = async (data) => {
  const res = await api.post('/api/v1/auth/login', data);
  return res.data;
};

export const getDrugs = async (search) => {
  const res = await api.get(`/api/v1/drugs?search=${search || ''}`, {
    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
  });
  return res.data;
};

export const subscribe = async (data) => {
  const res = await api.post('/api/v1/subscriptions/subscribe', data, {
    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
  });
  return res.data;
};

export const getSubscriptionStatus = async () => {
  const res = await api.get('/api/v1/subscriptions/status', {
    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
  });
  return res.data;
};

export const getAnalytics = async () => {
  const res = await api.get('/api/v1/analytics/demand', {
    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
  });
  return res.data;
};