import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

const api = axios.create({
  baseURL: process.env.BACKEND_URL,
});

export const login = async (data) => {
  const res = await api.post('/api/v1/auth/login', data);
  await AsyncStorage.setItem('token', res.data.token);
  return res.data;
};

export const getDrugs = async (search) => {
  const token = await AsyncStorage.getItem('token');
  const res = await api.get(`/api/v1/drugs?search=${search || ''}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
};

export const setToken = async (token) => {
  await AsyncStorage.setItem('token', token);
};